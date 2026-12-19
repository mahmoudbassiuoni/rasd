// Shared sheet (1.5.2): sheets are named by level + term + academic year, sorted newest year
// first, and the statistics of a column come from the rows already loaded.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

const T = {
  en: { shLvl: 'Level', shT1: 'Term 1', shT2: 'Term 2', shTS: 'Summer' },
  ar: { shLvl: 'ليفل', shT1: 'ترم 1', shT2: 'ترم 2', shTS: 'صيفي' },
};
const env = { T, t: (k) => T.ar[k] ?? k, shRows: [] };
const A = load(['SH_TM', 'shTmL', 'shNmF', 'shNm', 'shNmS', 'shSortK', 'shCmp', 'shStats', 'shAcYr', 'shYrs'], env);

test('the name is level, term, year and the optional label', () => {
  const f = { lvl: 1, term: '1', yr: '2026/2027' };
  assert.equal(A.shNmF(f, 'en'), 'Level 1 · Term 1 · 2026/2027');
  assert.equal(A.shNmF({ ...f, term: 'S', note: 'Mechanics' }, 'en'), 'Level 1 · Summer · 2026/2027 · Mechanics');
  assert.equal(A.shNm(f), 'ليفل 1 · ترم 1 · 2026/2027');
  assert.equal(A.shNmS(f), 'ليفل 1 · ترم 1');
  assert.equal(A.shNmF({ lvl: 0, term: '2', yr: '2025/2026' }, 'en'), 'Level 0 · Term 2 · 2025/2026');
});

test('an old sheet without the fields keeps its own name', () => {
  assert.equal(A.shNm({ name: 'Level 1' }), 'Level 1');
  assert.equal(A.shNmS({ name: 'Level 1' }), 'Level 1');
});

test('sheets sort by newest year, then term, then level', () => {
  const xs = [
    { id: 'a', lvl: 2, term: '1', yr: '2026/2027' }, { id: 'b', lvl: 1, term: '2', yr: '2026/2027' },
    { id: 'c', lvl: 1, term: '1', yr: '2026/2027' }, { id: 'd', lvl: 1, term: '1', yr: '2025/2026' }, { id: 'e', name: 'Level 1' },
  ];
  assert.deepEqual(xs.sort(A.shCmp).map((x) => x.id), ['c', 'a', 'b', 'd', 'e']);
});

test('statistics of a column', () => {
  env.shRows.push({ v: { HW1: { q: 10 } } }, { v: { HW1: { q: 6 }, CW1: { q: 3 } } }, { v: {} }, { v: { CW1: { q: 9 } } });
  const s = A.shStats('HW1');
  assert.deepEqual({ ...s }, { tot: 4, done: 2, miss: 2, pct: 50, avg: 8, hi: 10, lo: 6 });
  const e = A.shStats('CW9');
  assert.equal(e.done, 0); assert.equal(e.avg, null); assert.equal(e.pct, 0);
});

test('the academic year list holds this year and its neighbours', () => {
  const y = A.shAcYr();
  assert.match(y, /^\d{4}\/\d{4}$/);
  assert.ok(A.shYrs().includes(y));
  assert.ok(A.shYrs('2019/2020').includes('2019/2020'));
});
