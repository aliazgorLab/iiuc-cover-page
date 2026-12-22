import process from 'node:process';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { MongoClient } from 'mongodb';
import { readAdminAnalytics } from '../server/analytics/collect.js';
import { readFirestoreAdminAnalytics } from '../server/analytics/snapshot.js';

let connection;

async function collect() {
  const uri = process.env.ANALYTICS_MONGODB_URI;
  if (!uri) throw new Error('Missing analytics database configuration');
  if (!connection) {
    connection = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
      .connect().catch(error => { connection = undefined; throw error; });
  }
  const client = await connection;
  const hasDatabase = /^mongodb(?:\+srv)?:\/\/[^/?]+\/[^/?]+/i.test(uri);
  return readAdminAnalytics(hasDatabase ? client.db() : client.db('iiuc_cover_page'));
}

async function readMetrics() {
  const account = JSON.parse(process.env.ANALYTICS_FIREBASE_SERVICE_ACCOUNT || '{}');
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId || account.project_id !== projectId) throw new Error('Missing analytics project configuration');
  const app = getApps().find(instance => instance.name === 'admin-analytics')
    || initializeApp({ credential: cert(account), projectId }, 'admin-analytics');
  return readFirestoreAdminAnalytics(getFirestore(app), collect);
}

async function verifySession(authorization) {
  const base = process.env.VITE_API_URL;
  if (!base || new URL(base).protocol !== 'https:') throw new Error('Missing authentication API');
  const url = new URL('/api/v1/auth/me', base);
  return fetch(url, {
    headers: { Authorization: authorization }, redirect: 'error', signal: AbortSignal.timeout(15000),
  });
}

export async function handleAdminAnalytics(req, res, verify = verifySession, read = readMetrics) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Use GET.' });
  }
  const authorization = req.headers.authorization;
  if (!/^Bearer \S+$/i.test(authorization || '')) return res.status(401).json({ message: 'Sign in again.' });
  try {
    const session = await verify(authorization);
    if (!session.ok) {
      const status = [401, 403, 429].includes(session.status) ? session.status : 503;
      return res.status(status).json({ message: 'Could not verify the admin session.' });
    }
    const { user } = await session.json();
    const allowed = user?.accountStatus === 'ACTIVE' && (
      ['SUPER_ADMIN', 'MODERATOR'].includes(user.role) ||
      (user.role === 'ADMIN' && Array.isArray(user.permissions) &&
        (user.permissions.length === 0 || user.permissions.includes('VIEW_ANALYTICS')))
    );
    if (!allowed) return res.status(403).json({ message: 'Analytics permission required.' });
    return res.status(200).json({ success: true, data: await read() });
  } catch (error) {
    console.error('Admin analytics unavailable', error.name, error.code || '');
    return res.status(503).json({ message: 'Analytics are temporarily unavailable.' });
  }
}

export default function adminAnalytics(req, res) {
  return handleAdminAnalytics(req, res);
}
