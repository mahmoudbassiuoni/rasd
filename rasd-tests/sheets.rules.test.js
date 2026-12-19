// Shared sheet (1.5.3), server side: a TA writes a cell only while the sheet is not archived and the
// admin has not locked that column (CW1, HW1 …). The admin can always write. Runs in the emulator.
'use strict';
const test = require('node:test');
const { before, after, beforeEach } = test;
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, setDoc, updateDoc, deleteDoc, deleteField } = require('firebase/firestore');
const { joined, ownerEmail } = require('./lib/rules');
require('firebase/firestore').setLogLevel('silent');

const OWNER = ownerEmail();
const A = 'ta.a@example.com';
let env;
const as = (email) => env.authenticatedContext(email.replace(/\W/g, '_'), { email, email_verified: true }).firestore();
const cell = (by, q = 7) => ({ q, by, t: 1, ta: 'TA', hall: '113', sec: '1' });
const row = (k, by) => ({ c: '2023001', lk: k, v: { [k]: cell(by) } });

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'rasd-rules-test', firestore: { rules: joined(), host: '127.0.0.1', port: 8085 } });
});
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'rasd_users', A), { e: A });
    await setDoc(doc(db, 'rasd_sheets', 's1'), { name: 'Level 1 · Term 1 · 2026/2027', lvl: 1, term: '1', yr: '2026/2027', by: OWNER, at: 1 });
    await setDoc(doc(db, 'rasd_sheets', 's2'), { name: 'old', by: OWNER, at: 1, arch: true });
    await setDoc(doc(db, 'rasd_sheets', 's3'), { name: 'locked', by: OWNER, at: 1, lock: ['HW1'] });
    await setDoc(doc(db, 'rasd_sheets', 's3', 'rows', 'mine'), row('HW1', A));
  });
});

test('a TA scans into an open sheet', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_sheets', 's1', 'rows', 'r1'), row('HW1', A)));
});

test('nobody but the admin scans into an archived sheet', async () => {
  await assertFails(setDoc(doc(as(A), 'rasd_sheets', 's2', 'rows', 'r1'), row('HW1', A)));
  await assertSucceeds(setDoc(doc(as(OWNER), 'rasd_sheets', 's2', 'rows', 'r1'), row('HW1', OWNER)));
});

test('a locked column takes no new cells, edits or deletes from a TA', async () => {
  await assertFails(setDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'r1'), row('HW1', A)));
  await assertFails(updateDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'mine'), { 'v.HW1.q': 9 }));
  await assertFails(updateDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'mine'), { 'v.HW1': deleteField() }));
  await assertFails(deleteDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'mine')));
});

test('other columns of a sheet with a locked column stay open', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'r2'), row('CW2', A)));
  await assertSucceeds(updateDoc(doc(as(A), 'rasd_sheets', 's3', 'rows', 'mine'), { lk: 'CW1', 'v.CW1': cell(A) }));
});

test('only the admin archives or locks a sheet', async () => {
  await assertFails(updateDoc(doc(as(A), 'rasd_sheets', 's1'), { arch: true }));
  await assertFails(updateDoc(doc(as(A), 'rasd_sheets', 's1'), { lock: ['CW1'] }));
  await assertSucceeds(updateDoc(doc(as(OWNER), 'rasd_sheets', 's1'), { arch: true, lock: ['CW1'] }));
});
