import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { handleFeedback } from '../api/feedback.js';

const endpoint = 'https://script.google.com/macros/s/test-deployment/exec';
const report = { id: '2d69a648-9e0c-43f2-bc1a-6ec5a0747c5f', name: ' Student ', message: 'Preview issue' };

test('the public endpoint validates input and confirms only a recorded report', async t => {
  const send = globalThis.fetch;
  let configuredEndpoint;
  const server = createServer((req, res) => handleFeedback(req, res, configuredEndpoint));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/feedback`;
  const post = body => send(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const upstream = t.mock.method(globalThis, 'fetch', async (target, options) => {
    assert.equal(target, endpoint);
    assert.deepEqual(JSON.parse(options.body), { ...report, name: 'Student' });
    return Response.json({ saved: true });
  });
  assert.equal((await send(url)).status, 405);
  assert.equal((await post({ ...report, message: ' ' })).status, 400);
  for (configuredEndpoint of [undefined, '', 'https://script.google.com/macros/s/test-deployment/dev']) {
    const response = await post(report);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { saved: false, code: 'feedback_not_configured' });
  }
  assert.equal(upstream.mock.callCount(), 0);
  configuredEndpoint = ` ${endpoint} `;
  assert.deepEqual(await (await post({ ...report, recipient: 'ignored' })).json(), { saved: true });
  for (const reply of [() => Response.json({ saved: false }), () => new Response('<html>'),
    () => Promise.reject(new Error('unavailable'))]) {
    upstream.mock.mockImplementation(reply);
    const response = await post(report);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { saved: false });
  }
});
