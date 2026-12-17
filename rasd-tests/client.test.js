// Shared-category duplicate rule, app side (runs the real code from index.html).
// The rule, as Mahmoud describes it: in a shared category, a code already recorded in another
// file must not be recorded again when the two file names have the same first 3 parts
// (part 1 kind+number like CW1, part 2 university, part 3 status word). Parts 4-5 (Sec and the
// section numbers) and any extra template parts don't count. Different categories never clash.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

const NAMES = ['CORE0', 'core', 'lsuf', 'reEsc', 'nmRe', 'canon', 'nmMatch', 'pName', 'shId',
  'fcGrp', 'fcKeyOf', 'fcCodes', 'fcMeta', 'fcTake', 'tplName', 'tplRows', 'tplVal'];

function app(set = {}) {
  const D = { set, files: [], cats: [{ id: 'c1', shared: true, uni: 'KNU', st: 'emp' }, { id: 'c2', shared: true, uni: 'KNU', st: 'emp' }] };
  return load(NAMES, { D, accMe: () => ({ e: 'a@example.com' }), profGet: () => ({ ta: 'TA A' }) });
}
const A = app();
// values made inside the sandbox have its own Object/Array, so compare plain copies
const plain = (v) => JSON.parse(JSON.stringify(v));
// true = the second file is refused (same claim key as the first)
const clash = (n1, n2, code = '2023001', c1 = 'c1', c2 = 'c1') => A.fcKeyOf(c1, code, n1) === A.fcKeyOf(c2, code, n2);

test('file name parts are read from the template', () => {
  const x = A.nmMatch('CW3 KNU Late Sec 1,2');
  assert.equal(x.k + x.n, 'CW3'); assert.equal(x.u, 'KNU'); assert.equal(x.lw, 'Late');
  assert.equal(x.a, '1'); assert.equal(x.b, '2');
  assert.equal(A.nmMatch('CW3 KNU Sec 4,5').lw, '');
  assert.equal(A.nmMatch('HW12 KFS مش مرصود Sec 7,8').lw, 'مش مرصود');
  assert.equal(A.nmMatch('random name'), null);
});

test('a name built by the app reads back to the same first 3 parts', () => {
  for (const p of [{ k: 'CW', n: 1, u: 'KNU', lw: '', a: 1, b: 2 }, { k: 'HW', n: 14, u: 'KFS', lw: 'Late', a: 9, b: 10 }]) {
    const g = A.fcGrp(A.tplName(p));
    assert.deepEqual([g.k, g.u, g.lw], [p.k + p.n, p.u, p.lw]);
  }
});

test('same first 3 parts, other section: refused', () => {
  assert.ok(clash('CW1 KNU Sec 1,2', 'CW1 KNU Sec 3,4'));
  assert.ok(clash('CW1 KNU Late Sec 1,2', 'CW1 KNU Late Sec 5,6'));
  assert.ok(clash('HW2 KFS مش مرصود Sec 1,2', 'HW2 KFS مش مرصود Sec 9,10'));
});

test('same first 3 parts, same section: refused', () => {
  assert.ok(clash('CW1 KNU Sec 1,2', 'CW1 KNU Sec 1,2'));
});

test('case and spacing do not make two names different', () => {
  assert.ok(clash('CW1 KNU Sec 1,2', 'cw1  knu sec 3 , 4'));
  assert.ok(clash('CW1 KNU Late Sec 1,2', 'CW1 KNU late Sec 3,4'));
});

test('extra template parts (6, 7, ...) do not count', () => {
  assert.ok(clash('CW1 KNU Sec 1,2 Lab A', 'CW1 KNU Sec 3,4 Lab B'));
});

test('part 1 differs (CW/HW): recorded normally', () => {
  assert.ok(!clash('CW1 KNU Sec 1,2', 'HW1 KNU Sec 1,2'));
});

test('part 1 differs (number, CW1/CW2): recorded normally', () => {
  assert.ok(!clash('CW1 KNU Sec 1,2', 'CW2 KNU Sec 1,2'));
});

test('part 2 differs (university): recorded normally', () => {
  assert.ok(!clash('CW1 KNU Sec 1,2', 'CW1 KFS Sec 1,2'));
});

test('part 3 differs (status word): recorded normally', () => {
  assert.ok(!clash('CW1 KNU Sec 1,2', 'CW1 KNU Late Sec 1,2'));
  assert.ok(!clash('CW1 KNU Late Sec 1,2', 'CW1 KNU مش مرصود Sec 1,2'));
});

test('another code or another category: recorded normally', () => {
  assert.notEqual(A.fcKeyOf('c1', '2023001', 'CW1 KNU Sec 1,2'), A.fcKeyOf('c1', '2023002', 'CW1 KNU Sec 3,4'));
  assert.ok(!clash('CW1 KNU Sec 1,2', 'CW1 KNU Sec 3,4', '2023001', 'c1', 'c2'));
});

test('names outside the template: only the same name clashes', () => {
  assert.ok(clash('Quiz one', '  quiz   ONE '));
  assert.ok(!clash('Quiz one', 'Quiz two'));
  assert.ok(!clash('Quiz one', 'CW1 KNU Sec 1,2'));
});

test('a custom word added to the template is read as the same part', () => {
  const B = app({ tplCore: { k: ['CW', 'HW', 'LAB'], u: ['KNU', 'KFS', 'ZU'], late: ['Late', 'مش مرصود', 'Absent'], v3: 1 } });
  const k = (n) => B.fcKeyOf('c1', '1', n);
  assert.equal(k('LAB2 ZU Absent Sec 1,2'), k('LAB2 ZU Absent Sec 3,4'));
  assert.notEqual(k('LAB2 ZU Absent Sec 1,2'), k('LAB2 ZU Sec 1,2'));
});

test('the claim stored on the server carries the same 3 parts', () => {
  const m = A.fcMeta({ id: 'f1', hall: 'H1' }, 'c1', 'CW4 KFS Late Sec 3,4', '777');
  assert.deepEqual({ k: m.k, uni: m.uni, st: m.st, cat: m.cat, code: m.code, fid: m.fid, by: m.by, sec: m.sec },
    { k: 'CW4', uni: 'KFS', st: 'Late', cat: 'c1', code: '777', fid: 'f1', by: 'a@example.com', sec: '3,4' });
});

test('only codes (not name rows) are claimed, once each', () => {
  const f = { records: [{ code: '1' }, { code: '1' }, { code: '2' }, { code: 'x', nm: 1 }] };
  assert.deepEqual(plain(A.fcCodes(f)), ['1', '2']);
});

// a fake Firestore transaction around one claim document
function fakeFx(existing) {
  const store = { doc: existing };
  const fx = {
    db: {},
    fs: {
      doc: (db, col, id) => ({ col, id }),
      serverTimestamp: () => 'SERVER_TIME',
      runTransaction: async (db, fn) => fn({
        get: async () => ({ exists: () => !!store.doc, data: () => store.doc }),
        set: (ref, v) => { store.doc = v; },
      }),
    },
  };
  return { fx, store };
}

test('taking a code another file holds returns that file (the duplicate box)', async () => {
  const held = { fid: 'other', name: 'CW1 KNU Sec 1,2', ta: 'TA B', by: 'b@example.com' };
  const { fx, store } = fakeFx(held);
  const r = await A.fcTake(fx, 'k', { fid: 'mine', code: '1' });
  assert.deepEqual(plain(r), { dup: held });
  assert.equal(store.doc, held, 'the other claim is left as it was');
});

test('taking a free code, or one this file already holds, works', async () => {
  let { fx, store } = fakeFx(null);
  assert.deepEqual(plain(await A.fcTake(fx, 'k', { fid: 'mine' })), { ok: 1 });
  assert.equal(store.doc.fid, 'mine'); assert.equal(store.doc.at, 'SERVER_TIME');
  ({ fx, store } = fakeFx({ fid: 'mine' }));
  assert.deepEqual(plain(await A.fcTake(fx, 'k', { fid: 'mine' })), { ok: 1 });
});
