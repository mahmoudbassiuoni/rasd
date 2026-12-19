// Rasd assistant (1.5.1): the built-in, offline answers. Typed questions in Egyptian Arabic
// and English must land on the right help topic, and a question that has nothing to do with
// the app must match nothing (so the assistant says it isn't sure instead of guessing).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

const A = load(['AI_STOP', 'aiNorm', 'aiToks', 'AIKB', 'aiIndex', 'aiMatch'], { aiIdx: null });
const top = (q) => { const m = A.aiMatch(q); return m.length ? m[0].e.id : null; };

test('every help topic has words, a question and an answer in both languages', () => {
  const ids = new Set();
  for (const e of A.AIKB) {
    assert.ok(e.id && !ids.has(e.id), 'unique id ' + e.id); ids.add(e.id);
    assert.ok(e.w.trim().length > 3, e.id + ' words');
    assert.equal(e.q.length, 2, e.id + ' questions'); assert.equal(e.a.length, 2, e.id + ' answers');
    assert.ok(e.a.every((x) => x.length > 10), e.id + ' answers not empty');
  }
});

test('each suggested question finds its own topic', () => {
  for (const e of A.AIKB) for (const q of e.q) assert.equal(top(q), e.id, q);
});

test('everyday questions land on the right topic', () => {
  const cases = {
    'ازاي اعمل ملف جديد': 'new', 'عاوز ابعت الملف واتساب': 'send', 'الكود اتكرر ليه': 'dup', 'ازاي اكبر الخط': 'fs',
    'فين النسخ الاحتياطي': 'bk', 'ازاي اعرف الطالب ده في انهي ملف': 'find', 'ازاي امسح درجه غلط': 'edit',
    'عايز اعمل شيت فيه كل التكليفات': 'comb', 'الكاميرا بتقفل لوحدها': 'bat', 'how do i back up': 'bk',
    'عايز احط اسامي الطلبة': 'roster', 'الوضع الليلي': 'look', 'ازاي ارفع الملف للدكتور': 'upload', 'غير اللغه انجليزي': 'lang',
    'إزاي أأرشف الملفات القديمة': 'arch', 'الفلاش فين': 'torch', 'how do I make a new file': 'new',
  };
  for (const [q, id] of Object.entries(cases)) assert.equal(top(q), id, q);
});

test('a question outside the app matches nothing', () => {
  for (const q of ['ازاي اطبخ مكرونه', 'مين كسب الماتش امبارح', 'what is the weather']) assert.equal(top(q), null, q);
});

test('Arabic spelling variants are treated alike', () => {
  assert.equal(A.aiNorm('إزاي أعمل ملفّ جديدة'), A.aiNorm('ازاي اعمل ملف جديده'));
  assert.equal(A.aiNorm('٣ ملفات'), '3 ملفات');
});
