# Firestore rules (one Firebase project, two apps)

- `firestore.rules` — **Daftari** rules. Edit this file for Daftari.
- `rasd.rules` — **Rasd** rules. Edit this file for Rasd.

The workflow `.github/workflows/fs-rules.yml` joins the two files and publishes them
on every push. Changing either file can never remove the other app's rules, and the
workflow refuses to publish if either app's rules are missing.

Do not copy Rasd rules into `firestore.rules`, and do not define functions whose names
start with `rasd` there.

## Cloud Functions

`functions/` holds Rasd's Cloud Function `rasdAccessAlert` (instant access-request
alerts), with `firebase.json` and `.firebaserc` beside this file. It is deployed by hand
(`firebase deploy --only functions:rasd`), never by a workflow, and needs the Blaze plan.
See `functions/README.md`. `firebase.json` deploys functions only: Firestore rules are
still published by `fs-rules.yml`.
