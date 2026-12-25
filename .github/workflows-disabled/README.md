# Workflows are parked on purpose

This repo is a copy made from mahmoudbassiuoni/mahmoudbassiuoni.github.io. The old repo still
builds, publishes and serves the app. Do not move these files back to `.github/workflows/` until:

1. The new download/update link is chosen and the app code points to it.
2. The signing key secrets are added here (same keystore as before, or phones cannot update).
3. Google Cloud Workload Identity Federation is bound to this repo name.
4. Firestore rules are deployed from ONE repo only (the Firebase project is shared by both apps).
