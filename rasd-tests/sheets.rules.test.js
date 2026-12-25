// Shared sheet (1.5.3), server side: a TA writes a cell only while the sheet is not archived and the
// admin has not locked that column (CW1, HW1 …). The admin can always write. Runs in the emulator.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { before, after, beforeEach } = test;
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, deleteField, collection, query, where } = require('firebase/firestore');
const { joined, ownerEmail } = require('./lib/rules');
require('firebase/firestore').setLogLevel('silent');

const OWNER = ownerEmail();
const A = 'ta.a@example.com';
const B = 'ta.b@example.com';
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
    await setDoc(doc(db, 'rasd_sheets', 's1'), { name: 'Level 1 · Term 1 · 2026/2027', lvl: 1, term: '1', yr: '2026/2027', by: OWNER, at: 1, who: [A] });
    await setDoc(doc(db, 'rasd_sheets', 's2'), { name: 'old', by: OWNER, at: 1, arch: true, who: [A] });
    await setDoc(doc(db, 'rasd_sheets', 's3'), { name: 'locked', by: OWNER, at: 1, lock: ['HW1'], who: [A] });
    await setDoc(doc(db, 'rasd_users', B), { e: B });
    await setDoc(doc(db, 'rasd_sheets', 's4'), { name: 'from before the lists', by: OWNER, at: 1 });
    await setDoc(doc(db, 'rasd_sheets', 's4', 'rows', 'r0'), row('HW1', A));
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

test('a sheet is seen and written only by the people picked for it', async () => {
  await assertSucceeds(getDoc(doc(as(A), 'rasd_sheets', 's1')));
  await assertSucceeds(getDocs(collection(as(A), 'rasd_sheets', 's3', 'rows')));
  await assertFails(getDoc(doc(as(B), 'rasd_sheets', 's1')));
  await assertFails(getDocs(collection(as(B), 'rasd_sheets', 's3', 'rows')));
  await assertFails(setDoc(doc(as(B), 'rasd_sheets', 's1', 'rows', 'r1'), row('HW1', B)));
});

test('a member lists only his sheets; a list without the filter is refused', async () => {
  const q = await assertSucceeds(getDocs(query(collection(as(A), 'rasd_sheets'), where('who', 'array-contains', A))));
  assert.deepEqual(q.docs.map(d => d.id).sort(), ['s1', 's2', 's3']);
  const none = await assertSucceeds(getDocs(query(collection(as(B), 'rasd_sheets'), where('who', 'array-contains', B))));
  assert.equal(none.size, 0);
  await assertFails(getDocs(collection(as(A), 'rasd_sheets')));
});

test('a sheet with no list is the admin\u2019s alone', async () => {
  await assertFails(getDoc(doc(as(A), 'rasd_sheets', 's4')));
  await assertFails(getDocs(collection(as(A), 'rasd_sheets', 's4', 'rows')));
  await assertSucceeds(getDocs(collection(as(OWNER), 'rasd_sheets')));
  await assertSucceeds(getDocs(collection(as(OWNER), 'rasd_sheets', 's4', 'rows')));
});

test('only the admin picks who sees a sheet, and only he creates one', async () => {
  await assertFails(updateDoc(doc(as(A), 'rasd_sheets', 's1'), { who: [A, B] }));
  await assertFails(setDoc(doc(as(A), 'rasd_sheets', 'new'), { name: 'x', by: A, at: 1, who: [A] }));
  await assertSucceeds(updateDoc(doc(as(OWNER), 'rasd_sheets', 's1'), { who: [B] }));
  await assertFails(getDoc(doc(as(A), 'rasd_sheets', 's1')));
  await assertSucceeds(getDoc(doc(as(B), 'rasd_sheets', 's1')));
});

test('a user writes only his own Google name; the admin reads them all', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_names', A), { e: A, nm: 'TA A', at: 1 }));
  await assertFails(setDoc(doc(as(B), 'rasd_names', A), { e: A, nm: 'someone else', at: 1 }));
  await assertFails(setDoc(doc(as('stranger@example.com'), 'rasd_names', 'stranger@example.com'), { e: 'stranger@example.com', nm: 'x', at: 1 }));
  await assertFails(getDocs(collection(as(B), 'rasd_names')));
  await assertSucceeds(getDocs(collection(as(OWNER), 'rasd_names')));
});

test('a removed user reads and writes nothing, even while still named on a sheet or a shared category', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'rasd_fcats', 'c1'), { name: 'shared', who: [A] });
    await setDoc(doc(db, 'rasd_fcodes', 'k1'), { cat: 'c1', by: A, fid: 'f' });
    await deleteDoc(doc(db, 'rasd_users', A));
  });
  await assertFails(getDoc(doc(as(A), 'rasd_sheets', 's1')));
  await assertFails(getDocs(collection(as(A), 'rasd_sheets', 's3', 'rows')));
  await assertFails(setDoc(doc(as(A), 'rasd_sheets', 's1', 'rows', 'r9'), row('CW1', A)));
  await assertFails(getDoc(doc(as(A), 'rasd_fcats', 'c1')));
  await assertFails(getDoc(doc(as(A), 'rasd_fcodes', 'k1')));
  await assertFails(deleteDoc(doc(as(A), 'rasd_fcodes', 'k1')));
  await assertFails(updateDoc(doc(as(A), 'rasd_fcats', 'c1'), { name: 'mine now' }));
  await assertFails(setDoc(doc(as(A), 'rasd_names', A), { e: A, nm: 'x', at: 1 }));
  const own = await assertSucceeds(getDoc(doc(as(A), 'rasd_users', A)));
  assert.equal(own.exists(), false);
});
