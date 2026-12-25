#!/usr/bin/env bash
# One-off (run in Google Cloud Shell as the project owner): lets the GitHub workflows of
# mahmoudbassiuoni/rasd (main branch only) send Rasd's notifications and sync the users list
# in rasd-deab9, with no key file. Safe to run again.
set -euo pipefail
P=rasd-deab9 N=200208659666 REPO=mahmoudbassiuoni/rasd SA=app-push@rasd-deab9.iam.gserviceaccount.com

gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com \
  fcm.googleapis.com firestore.googleapis.com --project $P
gcloud iam service-accounts describe $SA --project $P >/dev/null 2>&1 ||
  gcloud iam service-accounts create app-push --display-name="Rasd notifications (GitHub)" --project $P
sleep 15
for R in roles/datastore.user roles/firebasecloudmessaging.admin; do
  gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=$R --condition=None --quiet >/dev/null
  echo "granted $R"
done
gcloud iam workload-identity-pools describe github --location=global --project $P >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools create github --location=global --display-name=GitHub --project $P
gcloud iam workload-identity-pools providers describe github-actions --workload-identity-pool=github --location=global --project $P >/dev/null 2>&1 ||
  gcloud iam workload-identity-pools providers create-oidc github-actions --workload-identity-pool=github --location=global --project $P \
    --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition="assertion.repository=='$REPO' && assertion.ref=='refs/heads/main'"
gcloud iam service-accounts add-iam-policy-binding $SA --project $P --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" >/dev/null
echo DONE
