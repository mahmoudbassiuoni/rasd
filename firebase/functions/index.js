// Rasd (رصد) Cloud Functions.
//
// rasdAccessAlert: the moment someone asks for access (a document in
// Firestore collection rasd_reqs is created, or re-sent with a new "at"),
// send the admin the same push the GitHub workflow "Rasd access-request alerts"
// sends (topic "rasd-admin"), then mark the request "notified" so the workflow,
// which stays as a fallback, does not send it again.
//
// Safe to run more than once for the same event: a transaction "claims" the
// request (notified = true) before the push, so only one run sends it.
// If the push fails, notified goes back to false and the workflow retries later.

const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

// Must be the region closest to the Firestore database (Firebase console >
// Firestore > the database's location): nam5 -> us-central1, eur3 -> europe-west1,
// a single region -> that same region. Set RASD_FN_REGION in functions/.env.
const REGION = process.env.RASD_FN_REGION || 'us-central1';

initializeApp();

const { handle } = require('./lib');

async function realSend(message) {
  if (process.env.RASD_DRY_RUN === '1') {
    // emulator only (functions/.env.local): record the message instead of pushing it
    await getFirestore().collection('_rasd_dryrun_sent').add({ message, at: Date.now() });
    return 'dry-run';
  }
  return getMessaging().send(message);
}

exports.rasdAccessAlert = onDocumentWritten(
  { document: 'rasd_reqs/{id}', region: REGION, retry: false, maxInstances: 2, memory: '256MiB', timeoutSeconds: 30 },
  (event) => handle(event, { db: getFirestore(), send: realSend, logger }),
);
