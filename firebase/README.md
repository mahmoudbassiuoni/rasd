# Firestore rules (one Firebase project, two apps)

- `firestore.rules` — **Daftari** rules. Edit this file for Daftari.
- `rasd.rules` — **Rasd** rules. Edit this file for Rasd.

Rasd has its own Firebase project (`rasd-deab9`). No workflow publishes its rules:
after changing `rasd.rules`, publish it by hand (Firebase console, or Cloud Shell), wrapped in
`rules_version = '2'; service cloud.firestore { match /databases/{database}/documents { … } }`
with a closing deny-all rule.

Do not copy Rasd rules into `firestore.rules`, and do not define functions whose names
start with `rasd` there.

## Cloud Functions

`functions/` holds Rasd's Cloud Function `rasdAccessAlert` (instant access-request
alerts), with `firebase.json` and `.firebaserc` beside this file. It is deployed by hand
(`firebase deploy --only functions:rasd`), never by a workflow, and needs the Blaze plan.
See `functions/README.md`. `firebase.json` deploys functions only: Firestore rules are
not published by it.
