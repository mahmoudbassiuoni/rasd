// Unit tests: no Firebase needed.  Run: npm test
const test = require('node:test');
const assert = require('node:assert');
const { buildMessage, shouldNotify, handle } = require('../lib');

test('message matches the GitHub workflow', () => {
  const m = buildMessage('a@b.com', 'app');
  assert.strictEqual(m.topic, 'rasd-admin');
  assert.deepStrictEqual(m.notification, { title: 'طلب دخول جديد', body: 'a@b.com عاوز يدخل التطبيق' });
  assert.deepStrictEqual(m.data, { req: '1', e: 'a@b.com', k: 'app' });
  assert.strictEqual(m.android.priority, 'high');
  assert.deepStrictEqual(m.android.notification, { channelId: 'rasd_reqs', color: '#2F6BFF', icon: 'ic_stat', priority: 'high' });
  assert.strictEqual(buildMessage('a@b.com', 'web').notification.body, 'a@b.com عاوز يشوف صفحة الملفات');
  assert.deepStrictEqual(buildMessage(undefined, undefined).data, { req: '1', e: '', k: 'app' });
});

test('when to send', () => {
  const r = { e: 'a@b.com', k: 'app', at: 1 };
  assert.strictEqual(shouldNotify(null, r), true, 'new request');
  assert.strictEqual(shouldNotify(null, { ...r, notified: true }), false, 'already notified');
  assert.strictEqual(shouldNotify(r, null), false, 'deleted');
  assert.strictEqual(shouldNotify({ ...r, notified: true }, { ...r, at: 2 }), true, 'sent again');
  assert.strictEqual(shouldNotify(r, { ...r, notified: true }), false, 'our own marking');
  assert.strictEqual(shouldNotify({ ...r, notified: true }, { ...r, notified: false }), false, 'revert after a failed push');
});

// a tiny in-memory stand-in for one Firestore document
function fakeDoc(data) {
  const doc = { data };
  const ref = { update: async (u) => { Object.assign(doc.data, u); } };
  const db = {
    runTransaction: async (fn) => fn({
      get: async () => ({ exists: !!doc.data, data: () => ({ ...doc.data }) }),
      update: (_ref, u) => { Object.assign(doc.data, u); },
    }),
  };
  const snap = (d) => (d ? { exists: true, data: () => ({ ...d }), ref } : { exists: false, ref });
  return { doc, db, snap };
}
const quiet = { info() {}, error() {} };

test('sends once and marks the request', async () => {
  const req = { e: 'a@b.com', k: 'web', at: 5 };
  const f = fakeDoc({ ...req });
  const sent = [];
  const ev = { data: { before: f.snap(null), after: f.snap(req) } };
  assert.strictEqual(await handle(ev, { db: f.db, send: async (m) => sent.push(m), logger: quiet }), 'sent');
  assert.strictEqual(f.doc.data.notified, true);
  // the same event delivered again (at-least-once delivery) does not send twice
  assert.strictEqual(await handle(ev, { db: f.db, send: async (m) => sent.push(m), logger: quiet }), 'claimed-elsewhere');
  assert.strictEqual(sent.length, 1);
  assert.strictEqual(sent[0].notification.body, 'a@b.com عاوز يشوف صفحة الملفات');
});

test('a failed push leaves the request for the workflow', async () => {
  const req = { e: 'a@b.com', k: 'app', at: 5 };
  const f = fakeDoc({ ...req });
  const ev = { data: { before: f.snap(null), after: f.snap(req) } };
  const r = await handle(ev, { db: f.db, send: async () => { throw Object.assign(new Error('boom'), { code: 'x' }); }, logger: quiet });
  assert.strictEqual(r, 'failed');
  assert.strictEqual(f.doc.data.notified, false);
});

test('an older event does not send when a newer write exists', async () => {
  const f = fakeDoc({ e: 'a@b.com', k: 'app', at: 9 });
  const ev = { data: { before: f.snap(null), after: f.snap({ e: 'a@b.com', k: 'app', at: 5 }) } };
  let n = 0;
  assert.strictEqual(await handle(ev, { db: f.db, send: async () => { n++; }, logger: quiet }), 'claimed-elsewhere');
  assert.strictEqual(n, 0);
});
