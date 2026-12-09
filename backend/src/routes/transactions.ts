import multipart from '@fastify/multipart';
import { CATEGORIES, CURRENCIES, type Category, type Currency, type Page, type PendingFamilySpend, type Transaction, type TransactionSource } from '@femate/shared';
import { and, desc, eq, gte, lt, lte, or, sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { audit } from '../audit/audit';
import { userCurrency } from '../bank/currency';
import { addExpense, parsedExpense, spentText } from '../bank/expenses';
import { accounts, transactions, users } from '../db/schema';
import { spendFromFamily } from '../family/requests';
import { categoryKey } from '../i18n';
import { ApiError } from '../lib/errors';
import { decodeCursor, encodeCursor } from '../lib/paginate';
import { toTransaction } from '../lib/serialize';
import { rangeFrom, rangeTo } from '../lib/time';
import { amountSchema, parse } from '../lib/validate';
import { MAX_AUDIO_BYTES } from '../stt/groq';

const category = z.enum(CATEGORIES as [Category, ...Category[]]);
const listQuery = z.object({
  from: z.iso.datetime({ offset: true }).or(z.iso.date()).optional(),
  to: z.iso.datetime({ offset: true }).or(z.iso.date()).optional(),
  category: category.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().optional(),
});
const family = z.boolean().optional();
const createBody = z.union([
  z.object({ text: z.string().trim().min(1, 'Type what you spent, e.g. “taxi 20k”.').max(300), family }),
  z.object({
    amount: amountSchema,
    category,
    description: z.string().trim().min(1).max(200),
    currency: z.enum(CURRENCIES as [Currency, ...Currency[]]).optional(),
    family,
  }),
]);
const voiceQuery = z.object({ family: z.enum(['true', 'false']).optional() });
const idParams = z.object({ id: z.string().min(1).max(64) });
const patchBody = z
  .object({ description: z.string().trim().min(1).max(200).optional(), category: category.exclude(['transfer']).optional() })
  .refine((b) => b.description !== undefined || b.category !== undefined, 'Send a new description or category.');
// Only what the user entered themselves can be deleted: bank, card and agent records are the source of truth.
const DELETABLE: TransactionSource[] = ['manual', 'voice'];

export async function transactionRoutes(app: FastifyInstance) {
  const { db, llm } = app;

  app.get('/transactions', async (req): Promise<Page<Transaction>> => {
    const q = parse(listQuery, req.query);
    const c = decodeCursor(q.cursor);
    const rows = await db
      .select()
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, req.userId),
          q.from ? gte(transactions.occurredAt, rangeFrom(q.from)) : undefined,
          q.to ? lte(transactions.occurredAt, rangeTo(q.to)) : undefined,
          q.category ? eq(transactions.category, q.category) : undefined,
          c ? or(lt(transactions.occurredAt, c.at), and(eq(transactions.occurredAt, c.at), lt(transactions.id, c.id))) : undefined,
        ),
      )
      .orderBy(desc(transactions.occurredAt), desc(transactions.id))
      .limit(q.limit + 1);
    const items = rows.slice(0, q.limit);
    const last = items.at(-1);
    return { items: items.map(toTransaction), nextCursor: rows.length > q.limit && last ? encodeCursor(last.occurredAt, last.id) : null };
  });

  /** A personal expense, or one paid from the family budget (Family Guard: may be blocked or sent for approval). */
  async function record(userId: string, e: Parameters<typeof addExpense>[2], fromFamily: boolean) {
    if (!fromFamily) return { transaction: toTransaction(await addExpense(db, userId, e)) };
    return spendFromFamily(db, userId, e);
  }

  app.post('/transactions', async (req, reply): Promise<Transaction | PendingFamilySpend> => {
    const b = parse(createBody, req.body);
    let e: { amount: number; currency?: Currency | null; category: Category; description: string };
    if ('text' in b) {
      // Free text ("taxi 20000", "coffee $4.50") is categorized by the LLM adapter; the amount must be found.
      const c = await llm.categorize(b.text);
      if (!c.amount || c.amount <= 0) throw new ApiError(400, 'INVALID_ARGS', 'Add an amount, for example “taxi 20k”.');
      e = await parsedExpense(db, req.userId, { ...c, amount: c.amount });
    } else {
      e = b;
    }
    const { family: _f, ...fields } = e as typeof e & { family?: boolean };
    const out = await record(req.userId, { ...fields, source: 'manual' }, b.family === true);
    if ('pending' in out) {
      reply.status(202);
      return { pending: out.pending };
    }
    reply.status(201);
    return out.transaction;
  });

  /** The caller's own transaction, or 404 (someone else's id looks the same as a missing one). */
  const own = async (userId: string, id: string) => {
    const [t] = await db.select().from(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
    if (!t) throw new ApiError(404, 'NOT_FOUND', 'That transaction doesn’t exist.');
    return t;
  };

  // Edit: the name and the category only. The amount stays, so balances and budgets never change here.
  app.patch('/transactions/:id', async (req): Promise<Transaction> => {
    const { id } = parse(idParams, req.params);
    const b = parse(patchBody, req.body);
    const old = await own(req.userId, id);
    // A move between own accounts is not spending: relabelling it would count it as an expense.
    if (b.category && old.category === 'transfer') throw new ApiError(409, 'NOT_EDITABLE', 'A transfer’s category can’t be changed.');
    const [t] = await db
      .update(transactions)
      .set({ ...(b.description !== undefined ? { description: b.description } : {}), ...(b.category ? { category: b.category } : {}) })
      .where(eq(transactions.id, id))
      .returning();
    return toTransaction(t!);
  });

  // Delete an expense the user typed or said, giving the money back to the account it came from.
  app.delete('/transactions/:id', async (req): Promise<{ ok: true }> => {
    const { id } = parse(idParams, req.params);
    const t = await own(req.userId, id);
    if (!DELETABLE.includes(t.source) || t.direction !== 'out' || t.category === 'transfer') {
      throw new ApiError(409, 'NOT_DELETABLE', 'Only expenses you typed or said can be deleted.');
    }
    if (t.familyId) throw new ApiError(409, 'NOT_DELETABLE', 'Family budget spends can’t be deleted.');
    await db.transaction(async (tx) => {
      // Refund only if this request removed the row: a second, parallel delete must not refund again.
      const gone = await tx.delete(transactions).where(eq(transactions.id, id)).returning({ id: transactions.id });
      if (!gone.length) throw new ApiError(404, 'NOT_FOUND', 'That transaction doesn’t exist.');
      await tx
        .update(accounts)
        .set({ balance: sql`${accounts.balance} + ${t.amount}` })
        .where(eq(accounts.id, t.accountId));
    });
    const cur = await userCurrency(db, req.userId);
    await audit(db, req.userId, {
      actor: 'user',
      event: 'expense.deleted',
      decision: 'info',
      reason: { key: 'Deleted {amount} for {category}: “{what}”.', params: { amount: spentText(t, cur), category: categoryKey(t.category), what: t.description } },
      details: { transactionId: t.id, amount: t.amount, category: t.category, source: t.source },
    });
    return { ok: true };
  });

  // Voice input (Stage 6): multipart field "audio" → Groq Whisper → the same categorizer as typed text.
  await app.register(async (voice) => {
    await voice.register(multipart, { limits: { files: 1, fields: 0, fileSize: MAX_AUDIO_BYTES } });
    voice.post('/transactions/voice', async (req, reply): Promise<{ transcript: string; transaction: Transaction } | ({ transcript: string } & PendingFamilySpend)> => {
      const q = parse(voiceQuery, req.query);
      if (!app.stt) throw new ApiError(503, 'STT_UNAVAILABLE', 'Voice input is off on the server right now. Type the expense instead.');
      if (!req.isMultipart()) throw new ApiError(400, 'INVALID_ARGS', 'Send the recording as multipart field “audio”.');
      const file = await req.file();
      if (!file || file.fieldname !== 'audio') throw new ApiError(400, 'INVALID_ARGS', 'Send the recording as multipart field “audio”.');
      const data = await file.toBuffer().catch((e: unknown) => {
        if ((e as { code?: string }).code === 'FST_REQ_FILE_TOO_LARGE') {
          throw new ApiError(413, 'AUDIO_TOO_LARGE', 'That recording is too big. Keep it under a minute.');
        }
        throw e;
      });
      if (!data.length) throw new ApiError(400, 'EMPTY_AUDIO', 'The recording was empty. Try again.');
      const [u] = await db.select({ voiceLanguage: users.voiceLanguage }).from(users).where(eq(users.id, req.userId));
      const transcript = await app.stt.transcribe({ data, filename: file.filename || 'voice.m4a', mimeType: file.mimetype, language: u?.voiceLanguage });
      if (!transcript) throw new ApiError(400, 'EMPTY_AUDIO', 'I didn’t hear anything. Try again, like “taxi 20000”.');
      const c = await llm.categorize(transcript);
      if (!c.amount || c.amount <= 0) {
        throw new ApiError(400, 'INVALID_ARGS', 'I heard “{heard}” but no amount. Try again, like “taxi 20000”.', { heard: transcript.slice(0, 120) });
      }
      const out = await record(req.userId, { ...(await parsedExpense(db, req.userId, { ...c, amount: c.amount })), source: 'voice' }, q.family === 'true');
      if ('pending' in out) {
        reply.status(202);
        return { transcript, pending: out.pending };
      }
      reply.status(201);
      return { transcript, transaction: out.transaction };
    });
  });
}
