# AIJ-007 — Testing and launch readiness

- **Step:** 7 of 7
- **Status:** ERROR — corrected APK build verified; phone retest pending
- **Progress:** 35%

## Verified build evidence
- [x] Web validation tests and production web build pass in GitHub Actions run #40 (run ID `49287210419`).
- [x] Android debug APK assembled successfully.
- [x] Debug APK artifact `AI-Guruji-debug-APK` uploaded; artifact ID `16751655385`.
- [ ] Reinstall the corrected APK on the owner's Android phone and complete real-device acceptance tests.
- [x] Diagnose blank Android screen: Vite default root-relative asset URLs are incompatible with Capacitor's local `file://` origin.
- [x] Add `vite.config.js` with `base: './'` so built JS/CSS use relative paths.
- [x] Verify new GitHub Actions run `49289066818`: Web tests/build and Android debug APK assembly/upload all succeeded.
- [x] Inspect new APK artifact `AI-Guruji-debug-APK`, artifact ID `16752921553`, SHA-256 `933b56e2d7959056cf3e9a74cf770351bc5b88efee6dd560b07bf6af323503f9`.

## Checklist
- [ ] Test dashboard on the owner's Android phone.
- [ ] Test task creation, editing, status, and handover.
- [ ] Test notes/tags and progress persistence.
- [ ] Test reports and backup/restore.
- [ ] Verify separation from EarnReferIndia.
- [ ] List remaining issues as BLOCKED or NOT VERIFIED.
- [ ] Obtain owner approval before any publish/deploy action.

## Evidence boundary
The owner reported a blank white page in the previously downloaded APK. Source inspection found Vite's default root-relative asset paths; Capacitor Android loads from a local file origin. A relative base fix is committed in `vite.config.js` (commit `136cd9dc8254609bc0c345740cde980dfcbc18dd`). Corrected APK build is verified in run `49289066818` and artifact `16752921553` is uploaded. Phone retest is still pending; CI success does not prove device behavior. CI success proves automated web tests/build and Android debug APK assembly/upload only. It does not prove APK installation, real-device behavior, file-picker round-trip, AI chat/memory/automation, or production readiness.

## Next action
Download the fresh artifact from run `49289066818` (artifact ID `16752921553`), install/update it on the Android phone, and retest. If the fresh APK still shows white, capture Android app crash/console evidence (or provide a screenshot/video) before making another code change. Then run and record the phone acceptance checklist. Do not claim 100% completion or publish/deploy before all required checks pass and the owner approves.
