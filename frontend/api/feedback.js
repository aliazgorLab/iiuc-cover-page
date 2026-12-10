import { Buffer } from 'node:buffer';
import process from 'node:process';

export default function feedback(req, res) {
  return handleFeedback(req, res, process.env.FEEDBACK_SCRIPT_URL);
}

export async function handleFeedback(req, res, endpoint) {
  function reply(code, body) {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(405, { saved: false });
  }
  if (!req.headers['content-type']?.startsWith('application/json')) return reply(415, { saved: false });
  let data = req.body;
  try {
    if (data === undefined) {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 24000) return reply(413, { saved: false });
        chunks.push(chunk);
      }
      data = Buffer.concat(chunks).toString('utf8');
    }
    if (typeof data === 'string') data = JSON.parse(data);
  } catch {
    return reply(400, { saved: false });
  }
  const { id, name, message } = data || {};
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
      typeof name !== 'string' || !name.trim() || name.length > 120 ||
      typeof message !== 'string' || !message.trim() || message.length > 4000) return reply(400, { saved: false });

  const scriptUrl = endpoint?.trim();
  if (!scriptUrl || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(scriptUrl)) {
    return reply(503, { saved: false, code: 'feedback_not_configured' });
  }
  try {
    const result = await fetch(scriptUrl, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name: name.trim(), message: message.trim() }), signal: AbortSignal.timeout(35000),
    });
    if (result.ok && (await result.json()).saved === true) return reply(200, { saved: true });
  } catch {
    // A retry uses the same report ID if Google's confirmation was lost.
  }
  return reply(502, { saved: false });
}
