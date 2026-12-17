// Joins firebase/firestore.rules (Daftari) and firebase/rasd.rules exactly as
// .github/workflows/fs-rules.yml does before it publishes, so the emulator tests the rules that go live.
'use strict';
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '../../firebase');
function joined() {
  const src = fs.readFileSync(path.join(dir, 'firestore.rules'), 'utf8');
  const rasd = fs.readFileSync(path.join(dir, 'rasd.rules'), 'utf8');
  const anchor = 'match /databases/{database}/documents {';
  const i = src.indexOf(anchor);
  if (i < 0) throw new Error('firestore.rules has no documents block');
  const j = i + anchor.length;
  return src.slice(0, j) + '\n' + rasd + '\n' + src.slice(j);
}
// the admin's email is written in rasd.rules (rasdOwner); read it from there instead of repeating it
function ownerEmail() {
  const m = /rasdOwnerEmail\(\)\s*\{\s*return\s*'([^']+)'/.exec(fs.readFileSync(path.join(dir, 'rasd.rules'), 'utf8'));
  if (!m) throw new Error('owner email not found in rasd.rules');
  return m[1];
}
module.exports = { joined, ownerEmail };
