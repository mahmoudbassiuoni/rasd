// Access-request rules (rasd_reqs), run in the Firestore emulator. Anyone signed in with a verified
// Google account may ask for access for himself only; the admin reads them, deletes them, and since
// 1.4.16 may mark one "notified" (nothing else) after the app has shown it.
'use strict';
const test = require('node:test');
const { before, after, beforeEach } = test;
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');
const { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs } = require('firebase/firestore');
const { joined, ownerEmail } = require('./lib/rules');
require('firebase/firestore').setLogLevel('silent');

const OWNER = ownerEmail();
const A = 'asker@example.com', B = 'allowed.user@example.com';
const ID = 'app_' + A;
let env;
const as = (email, verified = true) => env.authenticatedContext(email.replace(/\W/g, '_'), { email, email_verified: verified }).firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'rasd-reqs-test',
    firestore: { rules: joined(), host: '127.0.0.1', port: 8085 },
  });
});
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'rasd_users', B), { e: B });
    await setDoc(doc(ctx.firestore(), 'rasd_reqs', ID), { e: A, k: 'app', at: 1000 });
  });
});

test('someone asks for access for himself, as the app writes it', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'rasd_reqs', 'web_' + A), { e: A, k: 'web', at: 2000 }));
  await assertFails(setDoc(doc(as(A), 'rasd_reqs', 'app_' + B), { e: B, k: 'app', at: 2000 }));
  await assertFails(setDoc(doc(as('typed@example.com', false), 'rasd_reqs', 'app_typed@example.com'), { e: 'typed@example.com', k: 'app', at: 1 }));
});

test('the admin reads all requests; others read only their own', async () => {
  await assertSucceeds(getDocs(collection(as(OWNER), 'rasd_reqs')));
  await assertSucceeds(getDoc(doc(as(A), 'rasd_reqs', ID)));
  await assertFails(getDoc(doc(as(B), 'rasd_reqs', ID)));
  await assertFails(getDocs(collection(as(B), 'rasd_reqs')));
});

test('the admin marks a request notified', async () => {
  await assertSucceeds(updateDoc(doc(as(OWNER), 'rasd_reqs', ID), { notified: true }));
});

test('the admin may change nothing else, nor set notified back to false', async () => {
  await assertFails(updateDoc(doc(as(OWNER), 'rasd_reqs', ID), { notified: true, at: 5 }));
  await assertFails(updateDoc(doc(as(OWNER), 'rasd_reqs', ID), { k: 'web' }));
  await assertFails(updateDoc(doc(as(OWNER), 'rasd_reqs', ID), { notified: false }));
  await assertFails(updateDoc(doc(as(OWNER), 'rasd_reqs', ID), { notified: true, x: 1 }));
});

test('nobody else may mark someone else\'s request', async () => {
  await assertFails(updateDoc(doc(as(B), 'rasd_reqs', ID), { notified: true }));
});

test('the admin deletes a request (approve or refuse)', async () => {
  await assertSucceeds(deleteDoc(doc(as(OWNER), 'rasd_reqs', ID)));
});
