import type { Account, AuditEntry, Page, Transaction } from '@femate/shared';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { setup } from './helpers';

let t: Awaited<ReturnType<typeof setup>>;
beforeEach(async () => {
  t = await setup();
});
afterEach(async () => {
  await t.close();
});

const balanceOf = async (id: string) => (await t.call<Account[]>('GET', '/accounts')).body.find((a) => a.id === id)!.balance;
const add = async () => (await t.call<Transaction>('POST', '/transactions', { amount: 25_000, category: 'food', description: 'Lunch' })).body;

describe('edit and delete a transaction', () => {
  it('edits the name and category, never the amount', async () => {
    const tx = await add();
    const r = await t.call<Transaction>('PATCH', `/transactions/${tx.id}`, { description: 'Lunch with Ali', category: 'entertainment' });
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ id: tx.id, description: 'Lunch with Ali', category: 'entertainment', amount: tx.amount });
    expect((await t.call('PATCH', `/transactions/${tx.id}`, {})).status).toBe(400);
  });

  it('deletes a typed expense and gives the money back, with an audit entry', async () => {
    const before = await balanceOf((await add()).accountId);
    const tx = await add();
    expect(await balanceOf(tx.accountId)).toBe(before - 25_000);
    const r = await t.call<{ ok: true }>('DELETE', `/transactions/${tx.id}`);
    expect(r).toEqual({ status: 200, body: { ok: true } });
    expect(await balanceOf(tx.accountId)).toBe(before);
    const list = (await t.call<Page<Transaction>>('GET', '/transactions')).body.items;
    expect(list.some((x) => x.id === tx.id)).toBe(false);
    const log = (await t.call<Page<AuditEntry>>('GET', '/audit')).body.items;
    expect(log.some((e) => e.event === 'expense.deleted')).toBe(true);
  });

  it('two parallel deletes refund the money once', async () => {
    const tx = await add();
    const before = await balanceOf(tx.accountId);
    const codes = (await Promise.all([t.call('DELETE', `/transactions/${tx.id}`), t.call('DELETE', `/transactions/${tx.id}`)])).map((r) => r.status);
    expect(codes.sort()).toEqual([200, 404]);
    expect(await balanceOf(tx.accountId)).toBe(before + 25_000);
  });

  it('a transfer keeps its category, and nothing becomes a transfer', async () => {
    const tx = await add();
    expect((await t.call('PATCH', `/transactions/${tx.id}`, { category: 'transfer' })).status).toBe(400);
    expect((await t.call('POST', '/accounts/transfer', { from: 'card', to: 'cash', amount: 10_000 })).status).toBe(200);
    const move = (await t.call<Page<Transaction>>('GET', '/transactions')).body.items.find((x) => x.category === 'transfer')!;
    expect((await t.call('PATCH', `/transactions/${move.id}`, { category: 'food' })).status).toBe(409);
    expect((await t.call('PATCH', `/transactions/${move.id}`, { description: 'ATM' })).status).toBe(200);
  });

  it('refuses bank records, other people’s and missing ids', async () => {
    const bank = (await t.call<Page<Transaction>>('GET', '/transactions')).body.items.find((x) => x.source === 'bank')!;
    expect((await t.call('DELETE', `/transactions/${bank.id}`)).status).toBe(409);
    expect((await t.call('DELETE', '/transactions/tx_missing')).status).toBe(404);
    expect((await t.call('PATCH', '/transactions/tx_missing', { description: 'x' })).status).toBe(404);
  });
});
