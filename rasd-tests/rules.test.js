// Shared-category duplicate rule, server side: the Firestore rules for rasd_fcats and rasd_fcodes,
// run in the Firestore emulator (npm run test:rules starts it). A claim document holds one code of
// one shared category; only people on the category's list may read or take claims, nobody may take
// over the claim of someone still on the list (or the admin's), and only the claim's own file may change it.
// A claim of someone taken off the list may be taken over by a member who is on it.
'use strict';
const test = require('node:test');
const { before, after, beforeEach } = test;
const assert = require('node:assert/strict');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp, collection, query, where, getDocs } = require('firebase/firestore');
const { joined, ownerEmail } = require('./lib/rules');
require('firebase/firestore').setLogLevel('silent');

const OWNER = ownerEmail();
const A = 'member.a@example.com', B = 'member.b@example.com';
const C = 'not.on.list@example.com';     // allowed in the app, not on the category's list
const X = 'not.allowed@example.com';     // on the list, but not allowed in the app
const R = 'removed@example.com';         // was on the list, then removed

let env;
const as = (email, verified = true) => env.authenticatedContext(email.replace(/\W/g, '_'), { email, email_verified: verified }).firestore();

// a claim exactly as the app writes it (fcMeta + server time)
const claim = (by, fid, extra = {}) => ({
  cat: 'cat1', code: '2023001', k: 'CW1', uni: 'KNU', st: '', fid, name: 'CW1 KNU Sec 1,2',
  by, ta: 'TA', hall: '', sec: '1,2', at: serverTimestamp(), ...extra,
});
const KEY = 'cat1%7C2023001%7CCW1%7CKNU%7C';

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'rasd-rules-test',
    firestore: { rules: joined(), host: '127.0.0.1', port: 8085 },
  });
});
after(async () => { if (env) await env.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const e of [A, B, C, R]) await setDoc(doc(db, 'rasd_users', e), { e });
    await setDoc(doc(db, 'rasd_fcats', 'cat1'), { name: 'Physics', uni: 'KNU', st: 'emp', who: [A, B, X], by: OWNER, at: Timestamp.now() });
    await setDoc(doc(db, 'rasd_fcats', 'cat2'), { name: 'Math', uni: 'KNU', st: 'emp', who: [C], by: OWNER, at: Timestamp.now() });
    // R's old claim, written while R was still on the list
    await setDoc(doc(db, 'rasd_fcodes', 'old_r'), { ...claim(R, 'fileR'), code: '999', at: Timestamp.now() });
  });
});

test('a member takes a free code', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA')));
});

test('another member sees who holds the code but cannot take it over', async () => {
  await setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA'));
  const snap = await assertSucceeds(getDoc(doc(as(B), 'rasd_fcodes', KEY)));
  assert.equal(snap.data().by, A);
  await assertFails(setDoc(doc(as(B), 'rasd_fcodes', KEY), claim(B, 'fileB')));
  await assertFails(updateDoc(doc(as(B), 'rasd_fcodes', KEY), { fid: 'fileB', by: B, at: serverTimestamp() }));
  await assertFails(deleteDoc(doc(as(B), 'rasd_fcodes', KEY)));
});

test('a claim may carry the grade and the record time, and they follow an edit', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA', { q: 8.5, t: Date.now() })));
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA', { q: 10, t: Date.now() })));
  await assertFails(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA', { q: 'ten' })));
  await assertFails(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA', { extra: 1 })));
});

test('the holder may re-save the claim from the same file and free it', async () => {
  await setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA'));
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA', { name: 'CW1 KNU Sec 3,4', sec: '3,4' })));
  await assertSucceeds(deleteDoc(doc(as(A), 'rasd_fcodes', KEY)));
});

test('a claim must be in the writer\'s own name, with the server time and the app\'s fields only', async () => {
  const db = as(A);
  await assertFails(setDoc(doc(db, 'rasd_fcodes', KEY), claim(B, 'fileA')));
  await assertFails(setDoc(doc(db, 'rasd_fcodes', KEY), claim(A, 'fileA', { at: Timestamp.now() })));
  await assertFails(setDoc(doc(db, 'rasd_fcodes', KEY), claim(A, 'fileA', { extra: 1 })));
  await assertFails(setDoc(doc(db, 'rasd_fcodes', KEY), claim(A, 'fileA', { code: 'x'.repeat(301) })));
});

test('someone not on the category\'s list can neither read nor take its codes', async () => {
  await setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA'));
  await assertFails(getDoc(doc(as(C), 'rasd_fcodes', KEY)));
  await assertFails(setDoc(doc(as(C), 'rasd_fcodes', 'c_key'), claim(C, 'fileC')));
  await assertFails(getDoc(doc(as(C), 'rasd_fcats', 'cat1')));
  await assertFails(getDocs(query(collection(as(C), 'rasd_fcodes'), where('cat', '==', 'cat1'))));
});

test('being on the list is not enough without app access, or with an unverified email', async () => {
  await assertFails(setDoc(doc(as(X), 'rasd_fcodes', KEY), claim(X, 'fileX')));
  await assertFails(getDoc(doc(as(X), 'rasd_fcats', 'cat1')));
  await assertFails(setDoc(doc(as(A, false), 'rasd_fcodes', KEY), claim(A, 'fileA')));
});

test('members read only the shared categories they are listed on', async () => {
  await assertSucceeds(getDoc(doc(as(A), 'rasd_fcats', 'cat1')));
  await assertFails(getDoc(doc(as(A), 'rasd_fcats', 'cat2')));
  await assertSucceeds(getDocs(query(collection(as(A), 'rasd_fcats'), where('who', 'array-contains', A))));
  await assertFails(setDoc(doc(as(A), 'rasd_fcats', 'cat3'), { name: 'n', uni: 'KNU', st: 'emp', who: [A], by: A, at: serverTimestamp() }));
});

test('a removed member loses the category and cannot take codes; may still free an old claim', async () => {
  await assertFails(getDoc(doc(as(R), 'rasd_fcats', 'cat1')));
  await assertFails(setDoc(doc(as(R), 'rasd_fcodes', KEY), claim(R, 'fileR')));
  await assertFails(getDoc(doc(as(R), 'rasd_fcodes', 'old_r')));
  await assertSucceeds(deleteDoc(doc(as(R), 'rasd_fcodes', 'old_r')));
});

test('a removed member\'s old claim blocks nobody: a member on the list may take it over', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', 'old_r'), { ...claim(A, 'fileA'), code: '999' }));
  const snap = await getDoc(doc(as(B), 'rasd_fcodes', 'old_r'));
  assert.equal(snap.data().by, A);
});

test('taking over a removed member\'s claim needs being on the list, and keeps the category', async () => {
  await assertFails(setDoc(doc(as(C), 'rasd_fcodes', 'old_r'), { ...claim(C, 'fileC'), code: '999' }));
  await assertFails(setDoc(doc(as(R), 'rasd_fcodes', 'old_r'), { ...claim(R, 'fileR2'), code: '999' }));
  await assertFails(setDoc(doc(as(A), 'rasd_fcodes', 'old_r'), { ...claim(A, 'fileA'), code: '999', cat: 'cat2' }));
});

test('the admin\'s claim is never taken over, though the admin is not on the list', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'rasd_fcodes', 'adm'), { ...claim(OWNER, 'admFile'), at: Timestamp.now() });
  });
  await assertFails(setDoc(doc(as(A), 'rasd_fcodes', 'adm'), claim(A, 'fileA')));
});

test('the same person\'s second file may take over the claim (their newer record of the code)', async () => {
  await setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA'));
  await assertSucceeds(setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA2', { q: 7, t: Date.now() })));
  await assertFails(setDoc(doc(as(B), 'rasd_fcodes', KEY), claim(B, 'fileB')));
});

test('the admin manages categories and can clear any claim', async () => {
  const db = as(OWNER);
  await assertSucceeds(setDoc(doc(db, 'rasd_fcats', 'cat1'), { name: 'Physics', uni: 'KNU', st: 'emp', who: [A], by: OWNER, at: serverTimestamp() }));
  await setDoc(doc(as(A), 'rasd_fcodes', KEY), claim(A, 'fileA'));
  await assertSucceeds(getDoc(doc(db, 'rasd_fcodes', KEY)));
  await assertSucceeds(deleteDoc(doc(db, 'rasd_fcodes', KEY)));
});

test('removing a member from the list takes effect at once', async () => {
  await assertSucceeds(setDoc(doc(as(B), 'rasd_fcodes', 'b_key'), claim(B, 'fileB')));
  await setDoc(doc(as(OWNER), 'rasd_fcats', 'cat1'), { name: 'Physics', uni: 'KNU', st: 'emp', who: [A], by: OWNER, at: serverTimestamp() });
  await assertFails(setDoc(doc(as(B), 'rasd_fcodes', 'b_key2'), claim(B, 'fileB')));
  await assertFails(getDoc(doc(as(B), 'rasd_fcodes', 'b_key')));
});

test('a member\'s open listener hears at once that they were added to or taken off a category', async () => {
  const { onSnapshot } = require('firebase/firestore');
  const seen = [];
  const q = query(collection(as(A), 'rasd_fcats'), where('who', 'array-contains', A));
  const stop = onSnapshot(q, { includeMetadataChanges: true }, (s) => { if (!s.metadata.fromCache) seen.push({ ids: s.docs.map((d) => d.id).sort(), at: Date.now() }); });
  const until = async (ok) => { const t0 = Date.now(); while (Date.now() - t0 < 8000) { const last = seen[seen.length - 1]; if (last && ok(last.ids)) return last.at - t0; await new Promise((r) => setTimeout(r, 20)); } throw new Error('the listener never heard'); };
  await until((ids) => ids.includes('cat1'));
  const admin = as(OWNER);
  const data = (who) => ({ name: 'n', uni: 'KNU', st: 'emp', who, by: OWNER, at: serverTimestamp() });
  await setDoc(doc(admin, 'rasd_fcats', 'cat1'), data([B]));
  const gone = await until((ids) => !ids.includes('cat1'));
  await setDoc(doc(admin, 'rasd_fcats', 'cat1'), data([A, B]));
  const back = await until((ids) => ids.includes('cat1'));
  console.log(`listener: removed after ${gone} ms, added back after ${back} ms`);
  stop();
});
