function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return dateStr;
}

function getApiBase() {
  const raw = (
    process.env.VITE_API_URL ||
    process.env.API_URL ||
    'https://iiuc-cover-page.onrender.com/api/v1'
  )
    .trim()
    .replace(/\/+$/, '');
  return raw.endsWith('/api/v1') ? raw : `${raw}/api/v1`;
}

function buildPreviewMeta(snapshot) {
  if (!snapshot || !snapshot.fields) return null;
  const { type, fields } = snapshot;
  const dateText = formatDate(fields.submissionDate);

  if (type === 'assignment') {
    const title = `Assignment: ${fields.assignmentTitle} (${fields.courseCode})`;
    const description = [
      dateText ? `Date: ${dateText}` : '',
      fields.courseTitle,
      fields.teacherName,
    ]
      .filter(Boolean)
      .join(' • ');
    return { title, description };
  }

  if (type === 'labReport') {
    const labLabel = fields.experimentNo ? `Lab ${fields.experimentNo}` : 'Lab Report';
    const title = `${labLabel}: ${fields.experimentName} (${fields.courseCode})`;
    const description = [
      dateText ? `Date: ${dateText}` : '',
      fields.courseTitle,
      fields.teacherName,
    ]
      .filter(Boolean)
      .join(' • ');
    return { title, description };
  }

  return null;
}

export default async function handler(req, res) {
  const slug = String(req.query?.slug || '').trim().toLowerCase();
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'iiuccoverpage.vercel.app';
  const origin = `${proto}://${host}`;

  let html = '';
  try {
    const htmlRes = await fetch(`${origin}/index.html`);
    if (htmlRes.ok) {
      html = await htmlRes.text();
    }
  } catch {
    html = '';
  }

  if (!html) {
    return res.redirect(302, '/create/class');
  }

  if (slug && /^[a-z0-9-]+$/.test(slug)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const apiRes = await fetch(
        `${getApiBase()}/class-shares/${encodeURIComponent(slug)}`,
        { signal: controller.signal }
      );
      if (apiRes.ok) {
        const json = await apiRes.json();
        const meta = buildPreviewMeta(json?.data);
        if (meta) {
          const safeTitle = escapeHtml(meta.title);
          const safeDesc = escapeHtml(meta.description);

          html = html
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
            .replace(
              /<meta\s+name="title"\s+content="[^"]*"\s*\/?>/i,
              `<meta name="title" content="${safeTitle}" />`
            )
            .replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
              `<meta name="description" content="${safeDesc}" />`
            )
            .replace(
              /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
              `<meta property="og:title" content="${safeTitle}" />`
            )
            .replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
              `<meta property="og:description" content="${safeDesc}" />`
            );
        }
      }
    } catch {
      // Serve default index.html if backend is slow or unavailable
    } finally {
      clearTimeout(timer);
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return res.status(200).send(html);
}
