import { CURRENCIES, VOICE_LANGUAGES, type Currency, type User, type VoiceLanguage } from '@femate/shared';
import { eq } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { changeCurrency } from '../bank/currency';
import { DEMO, DEMO_MEMBER, resetDemo } from '../db/demo';
import { cards, users } from '../db/schema';
import { notFound } from '../lib/errors';
import { toUser } from '../lib/serialize';
import { parse } from '../lib/validate';

// Postgres integer: a bit over 2 billion minor units.
const amount = z.number().int().min(0).max(2_000_000_000);
const patchBody = z
  .object({
    monthlyIncome: amount,
    savingsGoalMonthly: amount,
    fixedCostsMonthly: amount,
    reportTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM, e.g. 21:00.'),
    expoPushToken: z.string().max(300),
    currency: z.enum(CURRENCIES as [Currency, ...Currency[]]),
    voiceLanguage: z.enum(VOICE_LANGUAGES as [VoiceLanguage, ...VoiceLanguage[]]),
  })
  .partial();

export async function meRoutes(app: FastifyInstance) {
  const { db } = app;

  app.get('/me', async (req): Promise<User> => {
    const [u] = await db.select().from(users).where(eq(users.id, req.userId));
    if (!u) throw notFound('User');
    return toUser(u);
  });

  app.patch('/me', async (req): Promise<User> => {
    const { currency, ...b } = parse(patchBody, req.body);
    // Converts the stored money first, so amounts sent in the same request are already in the new currency.
    if (currency) await changeCurrency(db, req.userId, currency);
    const [u] = Object.keys(b).length
      ? await db.update(users).set(b).where(eq(users.id, req.userId)).returning()
      : await db.select().from(users).where(eq(users.id, req.userId));
    if (!u) throw notFound('User');
    return toUser(u);
  });

  // App Store 5.1.1(v): an account made in the app can be deleted in the app. Every row cascades from users.
  app.delete('/me', async (req, reply) => {
    const [card] = await db.select().from(cards).where(eq(cards.userId, req.userId));
    // The ASA endpoint already declines cards it no longer knows, so a failed close doesn't block the deletion.
    if (card && app.cards) await app.cards.closeCard(card.lithicToken).catch((e: unknown) => req.log.warn(e, 'closing the Lithic card failed'));
    // The shared demo accounts come back fresh, so the review login keeps working.
    if (req.userId === DEMO.id || req.userId === DEMO_MEMBER.id) await resetDemo(db);
    else await db.delete(users).where(eq(users.id, req.userId));
    return reply.status(204).send();
  });
}
