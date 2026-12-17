// Access-request alerts, app side (runs the real reqHow from index.html).
// Since 1.4.16 the admin's app shows a new request the moment it is written: the sheet when the app
// is in front and free, a phone notification when the app is in the background or busy (a sheet or
// the camera open). A request already shown on this phone is not shown again; one the push already
// announced while the app was away pops when the app comes back.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./lib/app');

const { reqHow } = load(['reqHow']);
const r = { id: 'app_a@example.com', e: 'a@example.com', k: 'app', at: 1000 };
const none = new Set();

test('in front and free: the sheet', () => {
  assert.equal(reqHow(r, none, false, false), 'pop');
  assert.equal(reqHow({ ...r, notified: true }, none, false, false), 'pop');
});

test('in front but a sheet or the camera is open: a notification', () => {
  assert.equal(reqHow(r, none, false, true), 'note');
});

test('in the background: a notification, unless the push already announced it', () => {
  assert.equal(reqHow(r, none, true, false), 'note');
  assert.equal(reqHow({ ...r, notified: true }, none, true, false), '');
});

test('already shown on this phone: nothing; sent again (new time): shown again', () => {
  const seen = new Set(['app_a@example.com|1000']);
  for (const [h, b] of [[false, false], [false, true], [true, false]]) assert.equal(reqHow(r, seen, h, b), '');
  assert.equal(reqHow({ ...r, at: 2000 }, seen, false, false), 'pop');
});
