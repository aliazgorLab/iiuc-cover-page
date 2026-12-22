import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFirestoreAdminAnalytics } from '../server/analytics/snapshot.js';
import { handleAdminAnalytics } from '../api/admin-analytics.js';

test('only active accounts with analytics permission may read the snapshot', async () => {
  for (const [role, accountStatus, permissions, expected] of [
    ['STUDENT', 'ACTIVE', ['VIEW_ANALYTICS'], 403],
    ['ADMIN', 'BLOCKED', [], 403],
    ['ADMIN', 'ACTIVE', ['MANAGE_USERS'], 403],
    ['ADMIN', 'ACTIVE', ['VIEW_ANALYTICS'], 200],
    ['ADMIN', 'ACTIVE', [], 200],
    ['MODERATOR', 'ACTIVE', [], 200],
  ]) {
    let reads = 0;
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json() {} };
    await handleAdminAnalytics({ method: 'GET', headers: { authorization: 'Bearer test' } }, res,
      async () => Response.json({ user: { role, accountStatus, permissions } }),
      async () => { reads++; return {}; });
    assert.equal(res.code, expected);
    assert.equal(reads, expected === 200 ? 1 : 0);
  }
});

test('analytics snapshots preserve a newer concurrent refresh and reuse fresh metrics', async () => {
  let document;
  const ref = { get: async () => ({ data: () => document }) };
  const db = {
    doc(path) { assert.equal(path, 'adminAnalytics/overview'); return ref; },
    runTransaction(fn) {
      return fn({ get: () => ref.get(), set: (_, value) => { document = value; } });
    },
  };
  const first = { kpi: { totalStudents: 4 } };
  assert.deepEqual(await readFirestoreAdminAnalytics(db, async () => first), first);
  assert.deepEqual(await readFirestoreAdminAnalytics(db, assert.fail), first);
  document.collectedAt -= 120_000;
  const newer = { kpi: { totalStudents: 6 } };
  const result = await readFirestoreAdminAnalytics(db, async () => {
    document = { collectedAt: Date.now() + 1, metrics: newer };
    return first;
  });
  assert.deepEqual(result, newer);
  assert.deepEqual(document.metrics, newer);
});
