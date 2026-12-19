// Rasd 1.5.7: backup age text, the progress line under each shared sheet and the file-name markup.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '..', 'rasd-src', 'android-app', 'app', 'src', 'main', 'assets', 'www', 'index.html'), 'utf8');

function grab(name) {
  const at = src.indexOf(name);
  assert.ok(at >= 0, name + ' not found');
  return src.slice(at, src.indexOf('\n', at));
}

test('days text in Arabic and English', () => {
  let lang = 'ar';
  const L = () => lang, fmt = (n) => String(n);
  const daysTxt = eval(grab('const daysTxt=').replace(/^const daysTxt=/, '').replace(/;$/, ''));
  assert.equal(daysTxt(1), 'يوم');
  assert.equal(daysTxt(2), 'يومين');
  assert.equal(daysTxt(9), '9 أيام');
  assert.equal(daysTxt(12), '12 يوم');
  lang = 'en';
  assert.equal(daysTxt(1), '1 day');
  assert.equal(daysTxt(9), '9 days');
});

test('file names carry dir=auto and the fnm class everywhere they are listed', () => {
  assert.equal((src.match(/<h3 class="fnm" dir="auto">\$\{esc\(f\.name\)\}<\/h3>/g) || []).length, 3);
  assert.ok(src.includes('<b class="fnm" dir="auto">${esc(lf.name)}</b>'));
  assert.ok(!src.includes("<em>${t('shBeta')}</em>"), 'beta badge is gone from the home row');
});

test('progress line under a shared sheet', () => {
  const store = {};
  const LS = { get: (k) => store[k], set: (k, v) => { store[k] = v; } };
  const t = (k, v) => k + JSON.stringify(v || {}), fmt = (n) => String(n);
  const colOk = (k) => /^(CW|HW)([1-9]|[1-3]\d|40)$/.test(k);
  const shSumAll = eval(grab('const shSumAll=').replace(/^const shSumAll=/, '').replace(/;$/, ''));
  const shSumSet = eval('(' + grab('function shSumSet(') + ')');
  const shProgH = eval('(' + grab('function shProgH(') + '\n' + src.slice(src.indexOf('function shProgH(')).split('\n')[1] + ')');
  assert.equal(shProgH('x'), '');
  shSumSet('x', { c: 'CW3', d: 30, n: 40 });
  const h = shProgH('x');
  assert.ok(h.includes('75٪') && h.includes('width:75%') && !h.includes('class="lo"'));
  shSumSet('y', { c: 'HW2', d: 12, n: 35 });
  assert.ok(shProgH('y').includes('class="lo"'));
});
