Rasd — Android source. Every push to main that changes rasd-src/ is built by
.github/workflows/rasd-build.yml: it signs the APK with the RASD_KEYSTORE secret,
attaches it to a GitHub release (tag rasd-v<version>), publishes rasd/version.json + the
web app on GitHub Pages, and sends the update push.
Pull requests are checked by .github/workflows/rasd-check.yml (debug build, unit tests).
Release = bump versionCode/versionName in android-app/app/build.gradle and edit notes.json.
Version numbers: the first part grows freely; the 2nd and 3rd parts go 0-9 and roll over
at 10 (1.5.9 -> 1.6.0, 1.9.9 -> 2.0.0), like Daftari and QR Scanner. versionCode always goes up
by one. rasd-check.yml refuses a versionName that breaks this.
