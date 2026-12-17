// Rasd access-request alert logic, kept apart from index.js so tests can load it
// without Firebase credentials. See index.js for what it does.

// The same message the workflow builds (see .github/workflows/rasd-reqs.yml).
function buildMessage(e, k) {
  e = e || '';
  k = k || 'app';
  const body = e + (k === 'web' ? ' عاوز يشوف صفحة الملفات' : ' عاوز يدخل التطبيق');
  return {
    topic: 'rasd-admin',
    notification: { title: 'طلب دخول جديد', body },
    data: { req: '1', e, k },
    android: {
      priority: 'high',
      notification: { channelId: 'rasd_reqs', color: '#2F6BFF', icon: 'ic_stat', priority: 'high' },
    },
  };
}

// Send only for a new request, or one sent again (the app replaces the whole
// document with a new "at"). A write that only changes "notified" (our own
// marking, or the revert after a failed push) never sends.
function shouldNotify(before, after) {
  if (!after) return false;                 // deleted (approved or refused)
  if (after.notified === true) return false;
  if (!before) return true;                 // new request
  return before.at !== after.at || before.e !== after.e || before.k !== after.k;
}

async function handle(event, { db, send, logger }) {
  const before = event.data && event.data.before && event.data.before.exists ? event.data.before.data() : null;
  const after = event.data && event.data.after && event.data.after.exists ? event.data.after.data() : null;
  if (!shouldNotify(before, after)) return 'skip';

  const ref = event.data.after.ref;
  // claim it: only one run (this one, a retry, or the workflow) announces each request
  const claimed = await db.runTransaction(async (tx) => {
    const cur = await tx.get(ref);
    if (!cur.exists) return false;
    const d = cur.data();
    if (d.notified === true || d.at !== after.at) return false;   // already sent, or a newer write will handle it
    tx.update(ref, { notified: true });
    return true;
  });
  if (!claimed) return 'claimed-elsewhere';

  try {
    await send(buildMessage(after.e, after.k));
    logger.info('access-request alert sent', { kind: after.k || 'app' });   // no e-mail in the logs
    return 'sent';
  } catch (err) {
    logger.error('access-request alert failed; the workflow will retry', { code: err && err.code, msg: err && err.message });
    // let the GitHub workflow pick it up on its next run (this write does not trigger another send)
    await ref.update({ notified: false }).catch(() => {});
    return 'failed';
  }
}

module.exports = { buildMessage, shouldNotify, handle };
