import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createShortClassLink, loadClassShare, readClassLink } from '../src/utils/classShare.js';
import preview from '../api/class-preview.js';

globalThis.window = { location: { origin: 'https://covers.example' } };
const common = {
  courseCode: 'CSE-2401', courseTitle: 'ডিজিটাল সিস্টেম', teacherName: 'Dr. Karim',
  teacherDesignation: 'Lecturer', teacherDept: 'CSE', submissionDate: '2026-12-20',
};
const privateFields = {
  studentName: 'Private', studentId: '123', section: 'B', semester: '4', studentDept: 'EEE',
  profile: { email: 'private@example.com' }, attachedPdf: { name: 'Private.pdf' },
};
const encode = value => '#' + Buffer.from(JSON.stringify(value)).toString('base64url');

test('assignment links retain only class fields and the selected design', () => {
  const fields = { ...common, assignmentTitle: 'টপিক #1 & 2' };
  for (const design of ['v1', 'v2']) {
    const expected = { version: 1, type: 'assignment', design, fields };
    assert.deepEqual(readClassLink(encode({ ...expected, fields: { ...fields, ...privateFields } })), expected);
  }
});

test('lab links include only the selected experiment date and give each reader a fresh copy', () => {
  const fields = { ...common, experimentNo: '01', experimentName: 'Logic Gates', experimentDate: '2026-12-10' };
  for (const includeExperimentDate of [false, true]) {
    const hash = encode({ version: 1, type: 'labReport', design: 'v1',
      fields: { ...fields, includeExperimentDate, ...privateFields } });
    const copy = readClassLink(hash);
    assert.equal(copy.fields.experimentDate, includeExperimentDate ? fields.experimentDate : undefined);
    assert.equal(copy.fields.studentId, undefined);
    copy.fields.courseTitle = 'Edited';
    assert.equal(readClassLink(hash).fields.courseTitle, common.courseTitle);
  }
});

test('missing, corrupt, unsupported and incomplete snapshots are rejected', () => {
  const valid = { version: 1, type: 'assignment', design: 'v1', fields: { ...common, assignmentTitle: 'Topic' } };
  for (const hash of ['', '#bad!', encode(null), encode({ ...valid, version: 2 }),
    encode({ ...valid, type: 'project' }), encode({ ...valid, type: ['assignment'] }),
    encode({ ...valid, design: 'v9' }), encode({ ...valid, fields: {} }),
    encode({ ...valid, fields: { ...valid.fields, submissionDate: '2026-02-31' } })]) {
    assert.equal(readClassLink(hash), null);
  }
});

test('short links send only class details and use the saved slug', async (t) => {
  const fields = { ...common, assignmentTitle: 'Queue Displacement Defense' };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.example/api/v1/class-shares');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body).fields, fields);
    return Response.json({ data: { slug: 'queue-displacement-defense-a1b2' } });
  });
  const shortUrl = await createShortClassLink('assignment', 'v1', { ...fields, ...privateFields }, 'https://api.example/api/v1');
  assert.equal(shortUrl, 'https://covers.example/create/class/queue-displacement-defense-a1b2');
});

test('a failed save or invalid response never returns a fragment link', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  for (const reply of [
    () => Promise.reject(new Error('offline')),
    () => new Response(null, { status: 503 }),
    () => Response.json({ data: { slug: '../wrong' } }),
    () => new Response('<html>'),
  ]) {
    fetch.mock.mockImplementation(reply);
    await assert.rejects(createShortClassLink('assignment', 'v1',
      { ...common, assignmentTitle: 'Topic' }, 'https://api.example/api/v1'), /try again/);
  }
});

test('shared HTML has a single, escaped preview with the subject and submission date', async (t) => {
  const shell = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  for (const [type, topic, title] of [
    ['assignment', { assignmentTitle: 'Costs $& <limits>' }, 'Assignment — Costs $&amp; &lt;limits&gt;'],
    ['labReport', { experimentNo: '1', experimentName: 'test', includeExperimentDate: true,
      experimentDate: '2026-12-01' }, 'Lab report 1 — test'],
  ]) {
    const snapshot = { version: 1, type, design: 'v1', fields: { ...common, ...topic } };
    const fetch = t.mock.method(globalThis, 'fetch', async url => String(url).endsWith('/index.html')
      ? new Response(shell) : Response.json({ data: snapshot }));
    const res = { setHeader() {}, status(code) { assert.equal(code, 200); return this; },
      send(body) { return body; } };
    const html = await preview({ headers: { host: 'covers.example' }, query: { slug: 'topic-1234' } }, res);
    for (const tag of ['og', 'twitter']) {
      assert.equal(html.split(`"${tag}:title"`).length, 2);
      assert.ok(html.includes(`"${tag}:title" content="${title}"`));
      assert.ok(html.includes(`"${tag}:description" content="Submission date: 20 Dec 2026 · ${common.courseTitle} (CSE-2401)"`));
    }
    assert.ok(html.includes('<div id="root"></div>'));
    fetch.mock.restore();
  }
});

test('Firebase links save, open, and preview a public snapshot without contacting the legacy API', async (t) => {
  const project = 'demo-class-shares';
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  const realFetch = globalThis.fetch;
  const docs = new Map();
  const shell = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  t.mock.method(globalThis, 'fetch', async (input, options) => {
    const url = new URL(input);
    if (url.pathname === '/index.html') return new Response(shell);
    assert.equal(url.origin, 'https://firestore.googleapis.com');
    assert.ok(url.pathname.startsWith(`/v1/projects/${project}/databases/(default)/documents/classShares`));
    if (emulator) return realFetch(`http://${emulator}${url.pathname}${url.search}`, options);
    if (options?.method === 'POST') {
      docs.set(url.searchParams.get('documentId'), JSON.parse(options.body));
      return Response.json({});
    }
    const doc = docs.get(url.pathname.split('/').pop());
    return doc ? Response.json(doc) : new Response(null, { status: 404 });
  });
  const oldProject = process.env.VITE_FIREBASE_PROJECT_ID;
  process.env.VITE_FIREBASE_PROJECT_ID = project;
  t.after(() => {
    if (oldProject === undefined) delete process.env.VITE_FIREBASE_PROJECT_ID;
    else process.env.VITE_FIREBASE_PROJECT_ID = oldProject;
  });
  for (const [type, topic] of [
    ['assignment', { assignmentTitle: 'Barcelona' }],
    ['labReport', { experimentName: 'Barcelona', experimentNo: '1', includeExperimentDate: false }],
  ]) {
    const fields = { ...common, ...topic };
    const link = await createShortClassLink(type, 'v1', { ...fields, ...privateFields }, undefined, project);
    const slug = new URL(link).pathname.split('/').pop();
    assert.match(slug, /^barcelona-[a-f0-9]{16}$/);
    assert.deepEqual(await loadClassShare(slug, undefined, project), { version: 1, type, design: 'v1', fields });
    const res = { setHeader() {}, status(code) { assert.equal(code, 200); return this; }, send(html) { return html; } };
    const html = await preview({ headers: { host: 'covers.example' }, query: { slug } }, res);
    assert.ok(html.includes(type === 'assignment' ? 'Assignment — Barcelona' : 'Lab report 1 — Barcelona'));
    if (emulator) {
      const collection = `http://${emulator}/v1/projects/${project}/databases/(default)/documents/classShares`;
      assert.equal((await realFetch(collection)).status, 403);
      const document = await (await realFetch(`${collection}/${slug}`)).json();
      assert.equal((await realFetch(`${collection}/${slug}`, { method: 'PATCH',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: document.fields }) })).status, 403);
      document.fields.fields.mapValue.fields.studentId = { stringValue: 'private' };
      const otherSlug = 'test-' + crypto.randomUUID().replaceAll('-', '').slice(-16);
      assert.equal((await realFetch(`${collection}?documentId=${otherSlug}`, { method: 'POST',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: document.fields }) })).status, 403);
    }
  }
});
