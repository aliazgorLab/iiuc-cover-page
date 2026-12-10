const commonFields = ['courseCode', 'courseTitle', 'teacherName', 'teacherDesignation', 'teacherDept', 'submissionDate'];
const topicFields = {
  assignment: ['assignmentTitle'],
  labReport: ['experimentNo', 'experimentName'],
};
const maxFragmentLength = 16000;

// Both ends rebuild the snapshot from the same allowlist. Student and file data
// belong to the local workspace, even when an incoming URL contains extra keys.
function snapshot(type, design, data) {
  if (typeof type !== 'string' || !Object.hasOwn(topicFields, type) || !data || typeof data !== 'object' ||
      !(design === 'v1' || (type === 'assignment' && design === 'v2'))) {
    throw new Error('Unsupported shared cover.');
  }
  const fields = {};
  for (const field of [...commonFields, ...topicFields[type]]) {
    if (typeof data[field] !== 'string') throw new Error('Incomplete class details.');
    fields[field] = data[field].trim();
  }
  if (!fields.courseCode || !fields.courseTitle || !fields.teacherName ||
      !fields.submissionDate || topicFields[type].some(field => !fields[field])) {
    throw new Error('Enter the course code, course title, teacher name, submission date and ' +
      (type === 'assignment' ? 'assignment title.' : 'experiment number and name.'));
  }
  if (type === 'labReport') {
    if (typeof data.includeExperimentDate !== 'boolean') throw new Error('Invalid experiment date setting.');
    fields.includeExperimentDate = data.includeExperimentDate;
    if (fields.includeExperimentDate) fields.experimentDate = data.experimentDate;
  }
  const dates = fields.includeExperimentDate ? [fields.submissionDate, fields.experimentDate] : [fields.submissionDate];
  for (const date of dates) {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(date).toJSON()?.slice(0, 10) !== date) {
      throw new Error('Enter a valid date for each selected date field.');
    }
  }
  return { version: 1, type, design, fields };
}

export function readClassSnapshot(value) {
  try {
    return value && typeof value === 'object' && value.version === 1
      ? snapshot(value.type, value.design, value.fields)
      : null;
  } catch {
    return null;
  }
}

export function createClassLink(type, design, data) {
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot(type, design, data)));
  if (bytes.length > maxFragmentLength * 3 / 4) throw new Error('Shorten the class details before sharing.');
  const encoded = btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  return new URL('/create/class#' + encoded, window.location.origin).href;
}

export async function createShortClassLink(type, design, data, apiBaseUrl) {
  const payload = snapshot(type, design, data);
  const fallbackUrl = createClassLink(type, design, data);

  if (!apiBaseUrl || typeof fetch !== 'function') {
    return fallbackUrl;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 15000) : null;

  try {
    const res = await fetch(`${apiBaseUrl}/class-shares`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: payload.type,
        design: payload.design,
        fields: payload.fields,
      }),
      signal: controller?.signal,
    });
    if (!res.ok) return fallbackUrl;
    const json = await res.json();
    const slug = json?.data?.slug;
    if (typeof slug === 'string' && /^[a-z0-9-]+$/i.test(slug)) {
      return new URL(`/create/class/${slug}`, window.location.origin).href;
    }
    return fallbackUrl;
  } catch {
    return fallbackUrl;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export function readClassLink(hash) {
  try {
    const encoded = hash.slice(1);
    if (encoded.length > maxFragmentLength || !/^[\w-]+$/.test(encoded)) return null;
    const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
    const json = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
    const value = JSON.parse(json);
    return readClassSnapshot(value);
  } catch {
    return null;
  }
}
