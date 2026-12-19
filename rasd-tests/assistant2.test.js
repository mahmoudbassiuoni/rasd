// Rasd assistant (1.5.4, like Daftari's): the reply is split from its follow-up questions and its
// "take me there" line, Markdown becomes safe HTML, and the fastest Flash model is picked first.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

const AIKB = [{ id: 'new', go: 'newFile', q: ['a', 'b'], a: ['x', 'y'], w: 'new' }];
const A = load(['aiClean', 'aiMd', 'aiRank', 'AI_BAD', 'aiThink', 'aiKind'], {
  AIKB, aiGoOk: (k) => !!k, esc: (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
  AI_TXT: /\.(txt|csv|md|json|log)$/i, AI_XL: /\.(xlsx|xls)$/i, AI_DOCX: /\.docx$/i,
});

test('suggestions and GO line are taken out of the reply', () => {
  const c = A.aiClean('اعمل كده\nGO:new\nاقتراحات: سؤال أول | سؤال تاني | سؤال تالت');
  assert.equal(c.text, 'اعمل كده'); assert.equal(c.go, 'newFile');
  assert.equal(JSON.stringify(c.sug.map((s) => s.q)), JSON.stringify(['سؤال أول', 'سؤال تاني', 'سؤال تالت']));
  const e = A.aiClean('Do this\nSuggestions: one | two');
  assert.equal(e.text, 'Do this'); assert.equal(e.sug.length, 2);
  assert.equal(A.aiClean('half way\nاقترا').text, 'half way');
  assert.equal(A.aiClean('x\nGO:nothing').go, null);
});

test('Markdown is escaped first, then formatted', () => {
  const h = A.aiMd('**bold** <img src=x>\n- one\n- two\n\n| a | b |\n|---|---|\n| 1 | 2 |');
  assert.ok(h.includes('<b>bold</b>')); assert.ok(h.includes('&lt;img')); assert.ok(!h.includes('<img'));
  assert.ok(h.includes('<ul><li>one</li><li>two</li></ul>')); assert.ok(h.includes('<table>'));
});

test('the newest Flash model comes first; image, pro and preview models come later or not at all', () => {
  const r = A.aiRank(['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-2.5-flash-image', 'gemini-2.0-flash', 'gemini-2.5-flash-lite', 'gemma-3']);
  assert.equal(r[0], 'gemini-2.5-flash'); assert.ok(!r.includes('gemini-2.5-flash-image')); assert.ok(!r.includes('gemma-3'));
  assert.ok(r.indexOf('gemini-2.5-pro') > r.indexOf('gemini-2.0-flash'));
});

test('replies are fast: thinking is off or low', () => {
  assert.equal(JSON.stringify(A.aiThink('gemini-2.5-flash')), '{"thinkingBudget":0}');
  assert.equal(JSON.stringify(A.aiThink('gemini-3-flash')), '{"thinkingLevel":"low"}');
});

test('attachment kinds', () => {
  const k = (name, type) => A.aiKind({ name, type });
  assert.equal(k('a.jpg', 'image/jpeg'), 'img'); assert.equal(k('a.pdf', ''), 'pdf'); assert.equal(k('a.mp3', 'audio/mpeg'), 'audio');
  assert.equal(k('a.xlsx', ''), 'xl'); assert.equal(k('a.docx', ''), 'docx'); assert.equal(k('a.csv', ''), 'txt'); assert.equal(k('a.zip', 'application/zip'), '');
});
