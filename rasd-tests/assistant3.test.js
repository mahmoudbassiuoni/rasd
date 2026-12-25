// Rasd assistant 1.5.6: a Rasd file the user attaches is read as code,grade,note; the assistant's tool calls
// become prepared changes (only codes that are in that file), and nothing changes until "Apply" is pressed.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

function app() {
  const D = { set: { mode: 'qty' }, files: [{ id: 'f1', name: 'Quiz 1', updated: 0, records: [
    { id: 'a', code: '1001', qty: 7, note: '' }, { id: 'b', code: '1002', qty: 9, note: 'late' }, { id: 'c', code: 'Ali', qty: 1, nm: 1 }] }] };
  const freed = [];
  let saved = 0;
  const A = load(['aiRasdF', 'aiRasdText', 'aiFromCall', 'aiApply'], {
    D, view: 'home', t: (k) => k, fmt: (n) => String(n), toast: () => {}, render: () => {}, updScan: () => {},
    save: () => { saved++; }, fcOn: () => true, fcFree: (f, c) => freed.push(c), fcQty: () => {},
  });
  return { A, D, freed, saved: () => saved };
}

test('the Rasd file goes to the assistant as code,grade,note with its id, named rows left out', () => {
  const { A } = app();
  const tx = A.aiRasdText({ fid: 'f1', n: 'Quiz 1' });
  assert.ok(tx.includes('file_id=f1')); assert.ok(tx.includes('1001,7,')); assert.ok(tx.includes('1002,9,late')); assert.ok(!tx.includes('Ali'));
  assert.ok(A.aiRasdText({ fid: 'gone', n: 'Old' }).includes('aiRasdGone'));
});

test('tool calls become prepared changes for codes in the file only', () => {
  const { A } = app();
  const g = A.aiFromCall({ name: 'set_grades', args: { file_id: 'f1', changes: [{ code: '1001', grade: 8 }, { code: '9999', grade: 5 }, { code: 'Ali', grade: 3 }] } });
  assert.equal(g.type, 'g'); assert.equal(g.done, 0); assert.deepEqual(g.ch.map((x) => x.c), ['1001']); assert.equal(g.ch[0].o, 7, 'the old grade is kept for the card');
  assert.equal(A.aiFromCall({ name: 'set_grades', args: { file_id: 'nope', changes: [{ code: '1001', grade: 8 }] } }), null);
  assert.equal(A.aiFromCall({ name: 'delete_codes', args: { file_id: 'f1', codes: ['9999'] } }), null);
  assert.equal(A.aiFromCall({ name: 'something_else', args: { file_id: 'f1' } }), null);
});

test('nothing changes until Apply; then grades, notes and deletes go to the file', () => {
  const { A, D, freed, saved } = app();
  const g = A.aiFromCall({ name: 'set_grades', args: { file_id: 'f1', changes: [{ code: '1001', grade: 8.5 }] } });
  assert.equal(D.files[0].records[0].qty, 7); assert.equal(saved(), 0);
  assert.equal(A.aiApply(g), true); assert.equal(D.files[0].records[0].qty, 8.5); assert.equal(g.done, 1); assert.equal(saved(), 1);
  const n = A.aiFromCall({ name: 'set_notes', args: { file_id: 'f1', changes: [{ code: '1002', note: 'ok' }] } });
  A.aiApply(n); assert.equal(D.files[0].records[1].note, 'ok');
  const d = A.aiFromCall({ name: 'delete_codes', args: { file_id: 'f1', codes: ['1002'] } });
  A.aiApply(d); assert.deepEqual(D.files[0].records.map((r) => r.code), ['1001', 'Ali']); assert.deepEqual(freed, ['1002']);
});

test('each message follows its own language, and the assistant icons exist before the first draw', () => {
  const { appSource } = require('./lib/source');
  const html = appSource();
  assert.ok(html.indexOf('aiSpark:') < html.indexOf('function render('), 'aiSpark is defined before the app draws (home "Ask Rasd" button)');
  const B = load(['aiLangOf'], { L: () => 'en' });
  assert.equal(B.aiLangOf('ازاي أعمل ملف؟'), 'ar'); assert.equal(B.aiLangOf('how do I make a file?'), 'en');
  assert.equal(B.aiLangOf('ازاي أعمل Excel؟'), 'ar'); assert.equal(B.aiLangOf('123'), 'en');
});

test('voice: words deleted while the mic is on are not added back', () => {
  const B = load(['aiWords', 'aiMicCut', 'aiJoin'], {});
  assert.equal(B.aiMicCut({ dropN: 2 }, 'hello world again'), 'again');
  assert.equal(B.aiMicCut({}, 'hello world'), 'hello world');
  assert.equal(B.aiMicCut({ dropN: 5 }, 'too short'), '');
});

test('the assistant is kept to Rasd: other topics are declined', () => {
  const { appSource } = require('./lib/source');
  const s = appSource();
  assert.ok(s.includes('You ONLY help with Rasd'), 'the system prompt keeps the assistant to Rasd');
});
