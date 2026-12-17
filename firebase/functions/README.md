# Rasd Cloud Functions

## `rasdAccessAlert`: instant access-request alerts

When someone asks for access in Rasd, the app writes a document to Firestore
`rasd_reqs`. Until now the GitHub workflow **Rasd access-request alerts**
(`.github/workflows/rasd-reqs.yml`) looked for new requests on a 5-minute schedule,
but GitHub runs scheduled jobs late and often skips them, so alerts came hours late.

`rasdAccessAlert` runs on every change to `rasd_reqs/{id}` and, for a new request
(or one sent again), sends the admin the same push the workflow sends: topic
`rasd-admin`, title «طلب دخول جديد», channel `rasd_reqs`, same `data`. It then marks
the request `notified`. In the emulator the push arrives at the admin about 2 seconds
after the request is written.

- Sends once per request: a transaction claims the request (`notified = true`) before
  the push, so a repeated event or the workflow never sends it twice.
- If the push fails, `notified` goes back to `false` and the workflow sends it on its
  next run.
- Writes that only change `notified`, and deletions (approve or refuse), send nothing.
- No e-mail address is written to the logs.

### The workflow stays, as a fallback

Keep `rasd-reqs.yml` running. It now leaves requests younger than 2 minutes to the
function, and still sends any request the function could not. It also copies the
allowed-users list to `rasd-access.json`, which the function does not do.
If the function is not deployed, nothing changes: the workflow works as before.

## Turning it on (owner only)

Nothing here is deployed automatically. Merging this code changes nothing in Firebase.

1. **Blaze plan.** Firebase console > project `daftari-515600` > Upgrade > Blaze.
   Blaze applies to the whole project (Daftari too). It needs a billing account and
   a card. Then, in Google Cloud console > Billing > Budgets & alerts, add a small
   budget (for example 1 USD) with e-mail alerts, because Blaze has no spending cap.
2. **Region.** Firebase console > Firestore Database: note the location of `(default)`.
   - `nam5` (the usual default): nothing to change, the function uses `us-central1`.
   - `eur3`: set `RASD_FN_REGION=europe-west1` in `firebase/functions/.env`.
   - a single region such as `europe-west1` or `me-central1`: put that same region there.
3. **Deploy**, from Google Cloud Shell (console.cloud.google.com, top bar `>_`; it has
   Node and the Firebase CLI) or any computer with Node 22 and `npm i -g firebase-tools`:

   ```
   git clone --depth 1 https://github.com/mahmoudbassiuoni/mahmoudbassiuoni.github.io
   cd mahmoudbassiuoni.github.io/firebase/functions
   npm ci
   cd ..
   firebase login --no-localhost
   firebase deploy --only functions:rasd
   ```

   The first deploy turns on the Google APIs it needs (Cloud Functions, Cloud Build,
   Artifact Registry, Cloud Run, Eventarc, Pub/Sub) and may take a few minutes.
   When it asks how long to keep container images, answer `1` (day): old images are
   the only storage this adds.
4. **Test.** From another Google account, ask for access in Rasd. The admin phone
   should get «طلب دخول جديد» within seconds. Logs:
   `firebase functions:log --only rasdAccessAlert`, or Firebase console > Functions.

### Permissions

- Deploying needs an account that is Owner of the project (the owner's own account).
  No new GitHub secret and no new key file are needed.
- At run time the function uses the project's default compute service account, which
  can already read Firestore and send FCM. To narrow it, create a service account with
  only **Cloud Datastore User** and **Firebase Cloud Messaging Admin**, add
  `serviceAccount: '<name>@daftari-515600.iam.gserviceaccount.com'` to the options in
  `index.js`, and deploy again.

### Cost

- The function runs about 3 times per request (the request, its `notified` mark, its
  deletion), a few milliseconds each. Hundreds of requests a month stay well inside
  the free monthly allowance of Cloud Functions (2 million calls).
- FCM pushes are free. Firestore reads/writes per request are a handful, inside the free
  allowance Daftari and Rasd already use.
- Possible small charges: container image storage in Artifact Registry and build time in
  Cloud Build, each with its own free allowance; the 1-day cleanup in step 3 keeps
  storage minimal. The budget alert in step 1 tells you if anything costs money.

### To turn it off

`firebase functions:delete rasdAccessAlert --region <region>`. The workflow keeps
sending alerts as before (on GitHub's schedule).

## Tests

```
cd firebase/functions
npm ci
npm test                 # unit tests, no Firebase needed
npm run test:emulator    # the real function in the Firebase emulators (Java + firebase-tools)
```

The emulator reads `.env.local` (`RASD_DRY_RUN=1`), so it records pushes in
`_rasd_dryrun_sent` and never sends any. `.env.local` is never deployed.
The workflow `rasd-functions-check.yml` runs both on pull requests.
