// Emulator test: runs the real function in the Firebase emulators.
// Run from firebase/functions:  npm run test:emulator   (needs Java and firebase-tools)
// The emulator loads .env.local, so pushes are recorded in _rasd_dryrun_sent, never sent.
const test = require('node:test');
const assert = require('node:assert');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'run this through "firebase emulators:exec"');
initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-rasd' });
const db = getFirestore();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms = 20000) {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) return v;
    await sleep(250);
  }
}
const sentFor = async (e) => (await db.collection('_rasd_dryrun_sent').get()).docs
  .map((d) => d.data().message).filter((m) => m.data.e === e);

test('a new request is announced at once, exactly once', async () => {
  const e = 'new@example.com';
  const ref = db.doc('rasd_reqs/app_' + e);
  const t0 = Date.now();
  await ref.set({ e, k: 'app', at: Date.now() });   // what the app writes
  const done = await waitFor(async () => (await ref.get()).data().notified === true);
  assert.ok(done, 'request was not marked notified');
  console.log('marked notified after', Date.now() - t0, 'ms');
  await sleep(2000);   // give any duplicate run time to show up
  const sent = await sentFor(e);
  assert.strictEqual(sent.length, 1);
  assert.strictEqual(sent[0].topic, 'rasd-admin');
  assert.strictEqual(sent[0].notification.body, e + ' عاوز يدخل التطبيق');
  assert.strictEqual(sent[0].android.notification.channelId, 'rasd_reqs');
});

test('a request sent again is announced again; a notified-only change is not', async () => {
  const e = 'again@example.com';
  const ref = db.doc('rasd_reqs/web_' + e);
  await ref.set({ e, k: 'web', at: 1000 });
  assert.ok(await waitFor(async () => (await ref.get()).data().notified === true));
  // the workflow's revert-style write (only "notified") must not send
  await ref.update({ notified: false });
  await sleep(3000);
  assert.strictEqual((await sentFor(e)).length, 1);
  // the app sends the request again: setDoc replaces the document with a new "at"
  await ref.set({ e, k: 'web', at: 2000 });
  assert.ok(await waitFor(async () => (await sentFor(e)).length === 2));
  assert.strictEqual((await sentFor(e))[1].notification.body, e + ' عاوز يشوف صفحة الملفات');
  assert.strictEqual((await ref.get()).data().notified, true);
});

test('an approved (deleted) request sends nothing', async () => {
  const e = 'gone@example.com';
  const ref = db.doc('rasd_reqs/app_' + e);
  await ref.set({ e, k: 'app', at: 1, notified: true });   // already announced
  await ref.delete();
  await sleep(2500);
  assert.strictEqual((await sentFor(e)).length, 0);
});
