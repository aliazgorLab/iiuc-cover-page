import process from 'node:process';
import { getApiBaseUrl } from '../src/config/apiConfig.js';
import { readClassSnapshot } from '../src/utils/classShare.js';

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function renderPreview(html, { type, fields }, url) {
  const title = escapeHtml(type === 'assignment'
    ? `Assignment — ${fields.assignmentTitle}`
    : `Lab report ${fields.experimentNo} — ${fields.experimentName}`);
  const date = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(fields.submissionDate));
  const description = escapeHtml(`Submission date: ${date} · ${fields.courseTitle} (${fields.courseCode})`);
  const image = escapeHtml(new URL('/logo.png', url).href);

  return html
    .replace(/<title>[^<]*<\/title>/i, () => `<title>${title}</title>`)
    .replace(/<meta (?:name="(?:title|description)"|property="og:(?:title|description|image)") [^>]*>/gi, '')
    .replace('</head>', () => `<meta name="title" content="${title}">
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${escapeHtml(url.href)}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
  </head>`);
}

export default async function handler(req, res) {
  const slug = String(req.query?.slug || '').trim().toLowerCase();
  res.setHeader('Cache-Control', 'no-store');
  if (!/^[a-z0-9-]+$/.test(slug)) return res.status(404).send('Class link not found.');

  const origin = `https://${req.headers.host}`;
  const url = new URL(`/create/class/${slug}`, origin);
  const api = getApiBaseUrl(process.env.VITE_API_URL || process.env.API_URL);
  const siteHost = process.env.VERCEL_ENV === 'production'
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_URL;
  const shellUrl = new URL('/index.html', `https://${siteHost || 'iiuccoverpage.vercel.app'}`);
  try {
    const [shell, response] = await Promise.all([
      fetch(shellUrl, { signal: AbortSignal.timeout(10000) }),
      fetch(`${api}/class-shares/${slug}`, { signal: AbortSignal.timeout(55000) }).catch(() => null),
    ]);
    if (!shell.ok) throw new Error('Could not load the cover editor.');
    const html = await shell.text();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (response?.status === 404) return res.status(404).send(html);
    if (!response?.ok) return res.status(503).send(html);
    const snapshot = readClassSnapshot((await response.json())?.data);
    if (!snapshot) return res.status(503).send(html);
    res.setHeader('Cache-Control', 'public, s-maxage=86400');
    return res.status(200).send(renderPreview(html, snapshot, url));
  } catch {
    return res.status(503).send('The shared cover is temporarily unavailable. Please reload to try again.');
  }
}
