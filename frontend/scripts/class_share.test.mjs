import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createClassLink, createShortClassLink, readClassLink, readClassSnapshot } from '../src/utils/classShare.js';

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
    const url = new URL(createClassLink('assignment', design, { ...privateFields, ...fields }));
    assert.equal(url.pathname, '/create/class');
    const expected = { version: 1, type: 'assignment', design, fields };
    assert.deepEqual(JSON.parse(Buffer.from(url.hash.slice(1), 'base64url')), expected);
    assert.deepEqual(readClassLink(encode({ ...expected, fields: { ...fields, ...privateFields } })), expected);
  }
});

test('lab links include only the selected experiment date and give each reader a fresh copy', () => {
  const fields = { ...common, experimentNo: '01', experimentName: 'Logic Gates', experimentDate: '2026-12-10' };
  for (const includeExperimentDate of [false, true]) {
    const url = new URL(createClassLink('labReport', 'v1', { ...fields, includeExperimentDate, ...privateFields }));
    const copy = readClassLink(url.hash);
    assert.equal(copy.fields.experimentDate, includeExperimentDate ? fields.experimentDate : undefined);
    assert.equal(copy.fields.studentId, undefined);
    copy.fields.courseTitle = 'Edited';
    assert.equal(readClassLink(url.hash).fields.courseTitle, common.courseTitle);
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

test('createShortClassLink uses /create/class/<slug> when backend succeeds and falls back on failure', async () => {
  const fields = { ...common, assignmentTitle: 'Queue Displacement Defense' };
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ success: true, data: { slug: 'queue-displacement-defense-a1b2' } }),
  });

  const shortUrl = await createShortClassLink('assignment', 'v1', fields, 'https://api.example/api/v1');
  assert.equal(shortUrl, 'https://covers.example/create/class/queue-displacement-defense-a1b2');

  globalThis.fetch = async () => {
    throw new Error('network down');
  };

  const fallbackUrl = await createShortClassLink('assignment', 'v1', fields, 'https://api.example/api/v1');
  assert.ok(fallbackUrl.startsWith('https://covers.example/create/class#'));
  assert.deepEqual(readClassSnapshot(readClassLink(new URL(fallbackUrl).hash)), {
    version: 1,
    type: 'assignment',
    design: 'v1',
    fields,
  });

  globalThis.fetch = originalFetch;
});
