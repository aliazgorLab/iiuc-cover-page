import assert from 'node:assert/strict';
import { test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { getAdminAnalytics } from '../src/controllers/adminController.js';
import User from '../src/models/User.js';
import Cover from '../src/models/Cover.js';

test('admin analytics counts student accounts and groups covers from older profiles', async t => {
  const mongo = await MongoMemoryServer.create();
  t.after(async () => { await mongoose.disconnect(); await mongo.stop(); });
  await mongoose.connect(mongo.getUri());
  const { insertedId } = await User.collection.insertOne({
    email: 'legacy@example.test', academicInfo: { department: 'Law' },
  });
  await User.create([
    { name: 'Suspended', email: 'suspended@example.test', accountStatus: 'SUSPENDED' },
    { name: 'Admin', email: 'admin@example.test', role: 'ADMIN' },
  ]);
  await Cover.create({ userId: insertedId, coverType: 'ASSIGNMENT', templateId: 'test', coverData: { title: 'Test' } });
  let data;
  const response = { status() { return this; }, json(body) { data = body.data; } };
  await getAdminAnalytics({}, response, error => { throw error; });
  assert.equal(data.kpi.totalStudents, 2);
  assert.equal(data.kpi.activeStudents, 1);
  assert.equal(data.kpi.suspendedStudents, 1);
  assert.equal(data.kpi.totalCovers, 1);
  assert.deepEqual(data.coversByDept, [{ _id: 'Law', count: 1 }]);
  assert.equal(data.dailyTrend.length, 30);
});
