# Rasd tests

Also: `reqs.client.test.js` and `reqs.rules.test.js` test the access-request alerts (how the
admin's app shows a new request, and that only the admin may mark one "notified").

Tests for the shared-category duplicate rule: in a shared category, a code one member recorded
can't be recorded by another member in a file whose name has the same first 3 parts (CW1, KNU,
status word); the section and later parts don't count. The same person may use the code in
two of his own files, and a member taken off the category's list blocks nobody.

- `client.test.js` runs the app's real functions, taken from
  `rasd-src/android-app/app/src/main/assets/www/` (index.html with css/app.css and js/*.js, put back together by lib/source.js; nothing is copied).
- `rules.test.js` runs `firebase/rasd.rules`, joined into `firestore.rules` the same way the
  deploy workflow does, in the Firestore emulator.

Run locally (Node 22 and Java 21):

    cd rasd-tests
    npm ci
    npm test

On GitHub they run on every pull request that touches the app's web code, the rules or these
tests (`.github/workflows/rasd-tests.yml`). Nothing here is built into the app or published.
