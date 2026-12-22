const MAX_AGE_MS = 60_000;

// Call only after verifying the caller's admin analytics permission.
export async function readFirestoreAdminAnalytics(db, collect) {
  const ref = db.doc('adminAnalytics/overview');
  const startedAt = Date.now();
  const existing = (await ref.get()).data();
  if (existing?.metrics && startedAt - existing.collectedAt < MAX_AGE_MS) {
    return existing.metrics;
  }

  const metrics = await collect();
  return db.runTransaction(async tx => {
    const current = (await tx.get(ref)).data();
    if (current?.metrics && current.collectedAt >= startedAt) return current.metrics;
    tx.set(ref, { collectedAt: startedAt, metrics });
    return metrics;
  });
}
