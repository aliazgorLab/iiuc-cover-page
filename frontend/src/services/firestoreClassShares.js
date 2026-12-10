// These links have a longer suffix than the four hex digits on legacy API links.
export const isFirestoreShare = slug => /^[a-z0-9-]{1,32}-[0-9a-f]{16}$/.test(slug);

export function shareCollectionUrl(projectId) {
  if (!projectId || !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(projectId)) {
    throw new Error('Class sharing needs a valid VITE_FIREBASE_PROJECT_ID in the deployment settings.');
  }
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/classShares`;
}

export async function saveFirestoreShare(collection, snapshot) {
  const { type, design, fields } = snapshot;
  const title = fields.assignmentTitle || fields.experimentName;
  const prefix = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32).replace(/^-+|-+$/g, '')
    || (type === 'assignment' ? 'assignment' : 'lab-report');
  const values = Object.fromEntries(Object.entries(fields).map(([key, value]) => [
    key, typeof value === 'boolean' ? { booleanValue: value } : { stringValue: value },
  ]));
  const body = JSON.stringify({ fields: {
    version: { integerValue: '1' }, type: { stringValue: type }, design: { stringValue: design },
    fields: { mapValue: { fields: values } },
  } });
  for (let attempt = 0; attempt < 3; attempt++) {
    const suffix = crypto.randomUUID().replaceAll('-', '').slice(-16);
    const slug = `${prefix}-${suffix}`;
    const res = await fetch(`${collection}?documentId=${slug}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout(30000),
    });
    if (res.ok) return slug;
    if (res.status === 403) throw new Error('Firebase denied class sharing. Please contact the site administrator.');
    if (res.status !== 409) break;
  }
  throw new Error('Could not save the shared cover to Firebase. Please try again.');
}

export async function loadFirestoreShare(collection, slug) {
  const response = await fetch(`${collection}/${encodeURIComponent(slug)}`, { signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Firebase could not load the shared cover.');
  const { fields } = await response.json();
  return {
    version: Number(fields.version.integerValue), type: fields.type.stringValue, design: fields.design.stringValue,
    fields: Object.fromEntries(Object.entries(fields.fields.mapValue.fields).map(([key, value]) =>
      [key, value.stringValue ?? value.booleanValue])),
  };
}
