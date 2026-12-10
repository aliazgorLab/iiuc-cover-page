import crypto from 'crypto';
import express from 'express';
import ClassShare from '../models/ClassShare.js';

const router = express.Router();

const commonFields = [
  'courseCode',
  'courseTitle',
  'teacherName',
  'teacherDesignation',
  'teacherDept',
  'submissionDate',
];

const topicFields = {
  assignment: ['assignmentTitle'],
  labReport: ['experimentNo', 'experimentName'],
};

function sanitizeSnapshot(type, design, data) {
  if (
    typeof type !== 'string' ||
    !Object.hasOwn(topicFields, type) ||
    !data ||
    typeof data !== 'object' ||
    !(design === 'v1' || (type === 'assignment' && design === 'v2'))
  ) {
    throw new Error('Unsupported shared cover.');
  }

  const fields = {};
  for (const field of [...commonFields, ...topicFields[type]]) {
    if (typeof data[field] !== 'string') {
      throw new Error('Incomplete class details.');
    }
    fields[field] = data[field].trim();
  }

  if (
    !fields.courseCode ||
    !fields.courseTitle ||
    !fields.teacherName ||
    !fields.submissionDate ||
    topicFields[type].some((field) => !fields[field])
  ) {
    throw new Error(
      'Enter the course code, course title, teacher name, submission date and ' +
        (type === 'assignment' ? 'assignment title.' : 'experiment number and name.')
    );
  }

  if (type === 'labReport') {
    if (typeof data.includeExperimentDate !== 'boolean') {
      throw new Error('Invalid experiment date setting.');
    }
    fields.includeExperimentDate = data.includeExperimentDate;
    if (fields.includeExperimentDate) {
      fields.experimentDate = data.experimentDate;
    }
  }

  const dates = fields.includeExperimentDate
    ? [fields.submissionDate, fields.experimentDate]
    : [fields.submissionDate];

  for (const date of dates) {
    if (
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      new Date(date).toJSON()?.slice(0, 10) !== date
    ) {
      throw new Error('Enter a valid date for each selected date field.');
    }
  }

  return { version: 1, type, design, fields };
}

function buildTitleSlug(type, fields) {
  const rawTitle =
    type === 'assignment'
      ? fields.assignmentTitle
      : `${fields.courseCode}-${fields.experimentName}`;
  const clean = String(rawTitle || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
    .replace(/-+$/g, '');
  const prefix = clean || (type === 'assignment' ? 'assignment' : 'lab-report');
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${prefix}-${suffix}`;
}

// Create short class share link
router.post('/', async (req, res) => {
  try {
    const { type, design, fields } = req.body || {};
    const snapshot = sanitizeSnapshot(type, design, fields);

    let created = null;
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = buildTitleSlug(snapshot.type, snapshot.fields);
      try {
        created = await ClassShare.create({
          slug,
          version: snapshot.version,
          type: snapshot.type,
          design: snapshot.design,
          fields: snapshot.fields,
        });
        break;
      } catch (err) {
        if (err?.code === 11000 && attempt < 4) continue;
        throw err;
      }
    }

    return res.status(201).json({
      success: true,
      data: {
        slug: created.slug,
        urlPath: `/c/${created.slug}`,
      },
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Could not create shared class link.',
    });
  }
});

// Resolve short class share link
router.get('/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      return res.status(404).json({ success: false, message: 'Invalid class link.' });
    }

    const record = await ClassShare.findOne({ slug }).lean();
    if (!record) {
      return res.status(404).json({ success: false, message: 'Class link not found.' });
    }

    const snapshot = sanitizeSnapshot(record.type, record.design, record.fields);
    return res.json({ success: true, data: snapshot });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load class link.' });
  }
});

export default router;
