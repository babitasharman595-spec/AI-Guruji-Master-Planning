# AI Guruji — Tools Registry (Termux + HTML to APK)
Date: 2026-12-18
Scope: AI Guruji only. Keep fully separate from EarnReferIndia.
Status: PARTIAL — Termux code committed, NOT yet built or tested on device.

## 1. Termux (command executor on the phone)
- Role: AI Guruji runs scripts/commands on the Android phone (TECNO KL8h / Android 14) after a voice/text command.
- Device setup done by owner: `~/.termux/termux.properties` contains `allow-external-apps=true` (owner output confirmed 2026-12-18).
- App side (committed): `scripts/patch_android_termux.py` adds the `com.termux.permission.RUN_COMMAND` permission, the `<queries>` entry for `com.termux`, and a MainActivity with `runInTermux()` plus a JS bridge `window.AndroidTermux.run("command")`.
- Startup self-test: `echo ok > ~/test.txt`. Pass condition: `cat ~/test.txt` in Termux prints `ok`.
- Runs only while the AI Guruji app is open in the foreground. Background execution needs a Foreground Service (not built yet).
- Source rule: install Termux and all Termux plugins from the same source (F-Droid or GitHub), never mixed.
- Approval rule: commands that change external things (messages, posts, deployments, deletes, access changes) stay approval-gated with Fingerprint / Biometric Allow. No OTP flow.

## 2. HTML to APK (installed on phone, quick builds only)
- Role: fast test APKs from HTML/JS for UI preview.
- Limits: web-view wrapper only; no Java engine, no Termux RUN_COMMAND; signing key differs per build.
- Use a different package name from the real app so both can sit side by side.
- Not used for the real AI Guruji APK. The real APK comes from GitHub Actions.

## 3. Signing
- A fixed debug keystore is stored as `signing/debug.keystore.b64`; the workflow must decode it into `~/.android/debug.keystore` so every build has the same signature.
- It is a debug key. Replace it with a private release key before any public release.

## 4. Pending / NOT VERIFIED
- Workflow edit (`.github/workflows/ai-guruji-build.yml`) to call the patch script and restore the keystore: PENDING (owner paste required; connector could not edit workflow files).
- CI build with the patch: NOT VERIFIED.
- APK install and Termux test on the real device: NOT VERIFIED.
- Engine (`engine/`) calling `window.AndroidTermux.run`: NOT IMPLEMENTED.
- Foreground Service for background runs: NOT IMPLEMENTED.
- Gate from the 2026-12-15 report still applies: never uninstall or overwrite the existing app. If the new signing key conflicts with the installed app, use a side-by-side package name instead of uninstalling.
