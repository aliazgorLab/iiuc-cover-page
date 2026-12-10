import assert from 'node:assert/strict';
import { test } from 'node:test';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../src/models/User.js';
import Department from '../src/models/Department.js';
import BroadcastLog from '../src/models/BroadcastLog.js';
import {
  getBroadcastDepartments, getBroadcastRecipientsCount, sendBroadcastEmail, sendTestAnnouncementEmail,
} from '../src/controllers/adminController.js';

test('admin announcements use the reviewed audience and report provider outcomes', async t => {
  const mongo = await MongoMemoryServer.create();
  t.after(async () => { await mongoose.disconnect(); await mongo.stop(); });
  await mongoose.connect(mongo.getUri());
  const dept = 'Dept. of Computer Science & Engineering';
  await Department.create({ name: 'Department of Computer Science and Engineering', code: 'CSE' });
  const [student] = await User.create([
    { name: 'First', email: 'first@example.test', academicProfile: { department: dept } },
    { name: 'Second', email: 'second@example.test', department: 'Law' },
    { name: 'Legacy', email: 'legacy@example.test', academicInfo: { department: 'CSE' } },
    { name: 'Suspended', email: 'suspended@example.test', accountStatus: 'SUSPENDED' },
    { name: 'Admin', email: 'admin@example.test', role: 'ADMIN' },
  ]);
  const invoke = async (handler, body = {}) => {
    const res = { status(code) { this.code = code; return this; }, json(result) { this.body = result; } };
    await handler({ body, user: student }, res, error => { throw error; });
    return res;
  };
  assert.deepEqual((await invoke(getBroadcastDepartments)).body.data, ['CSE', 'Law']);
  for (const [audience, count] of [
    [{ targetType: 'ALL' }, 3],
    [{ targetType: 'DEPARTMENT', department: dept }, 2],
    [{ targetType: 'DEPARTMENT', department: 'CSE' }, 2],
    [{ targetType: 'SELECTIVE', selectedUserIds: [student.id] }, 1],
    [{ targetType: 'SELECTIVE', selectedUserIds: [] }, 0],
  ]) {
    assert.equal((await invoke(getBroadcastRecipientsCount, audience)).body.data.recipientCount, count);
  }
  assert.equal((await invoke(getBroadcastRecipientsCount, { targetType: 'unknown' })).code, 400);
  Object.assign(process.env, { SMTP_HOST: 'smtp.example.test', SMTP_PORT: '587', SMTP_USER: 'test', SMTP_PASS: 'test', SMTP_FROM: 'portal@example.test' });
  const messages = [];
  let authError = false;
  const transport = {
    async verify() { if (authError) throw Object.assign(new Error(), { code: 'EAUTH' }); },
    async sendMail(message) {
      if (message.to === 'second@example.test') throw new Error('Recipient rejected');
      messages.push(message);
      return { messageId: 'test-id' };
    },
    close() {},
  };
  t.mock.method(nodemailer, 'createTransport', () => transport);
  const draft = { subject: 'Release & fixes', title: 'Portal update', announcementBody: 'A test announcement.' };
  assert.equal((await invoke(sendTestAnnouncementEmail, { ...draft, testEmail: 'malformed' })).code, 400);
  assert.equal((await invoke(sendTestAnnouncementEmail, { ...draft, testEmail: 'preview@example.test' })).code, 200);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, 'preview@example.test');
  assert.equal(messages[0].from.address, 'portal@example.test');
  assert.equal(messages[0].subject, draft.subject);
  const broadcast = { ...draft, targetType: 'ALL', broadcastId: 'release-test' };
  authError = true;
  assert.equal((await invoke(sendBroadcastEmail, broadcast)).body.errors.errorCode, 'SMTP_AUTH_FAILED');
  assert.equal(await BroadcastLog.countDocuments(), 0);
  assert.equal(messages.length, 1);
  authError = false;
  const report = (await invoke(sendBroadcastEmail, broadcast)).body.data;
  assert.deepEqual([report.total, report.successful, report.failed, report.status], [3, 2, 1, 'COMPLETED_WITH_ERRORS']);
  assert.deepEqual(messages.slice(1).map(message => message.to).sort(), ['first@example.test', 'legacy@example.test']);
  assert.equal((await invoke(sendBroadcastEmail, broadcast)).code, 409);
  assert.equal((await BroadcastLog.findOne()).failedCount, 1);
});
