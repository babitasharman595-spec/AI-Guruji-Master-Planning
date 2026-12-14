# AIJ-007 — Testing and launch readiness

- **Step:** 7 of 7
- **Status:** IN PROGRESS — fresh APK built and uploaded; phone verification pending
- **Progress:** 35%

## Verified build evidence
- [x] Web validation tests and production web build pass in GitHub Actions run #40 (run ID `49287210419`).
- [x] Android debug APK assembled successfully.
- [x] Debug APK artifact `AI-Guruji-debug-APK` uploaded; artifact ID `16751655385`.
- [ ] Reinstall the latest APK on the owner's Android phone and complete real-device acceptance tests.
- [x] Add Guruji profile image to the dashboard welcome screen using the supplied Dropbox shared image URL.
- [ ] Verify the Dropbox image loads in the Android WebView; this requires an internet-connected phone.
- [x] Diagnose blank Android screen: Vite default root-relative asset URLs are incompatible with Capacitor's local `file://` origin.
- [x] Add `vite.config.js` with `base: './'` so built JS/CSS use relative paths.
- [x] Verify latest GitHub Actions run #53 (`49291131450`): web validation tests/build and Android debug APK assembly/upload all succeeded.
- [x] Inspect latest APK artifact `AI-Guruji-debug-APK`, artifact ID `16753017825`, SHA-256 `acdff45b1acace95d845973280527907ee19f73aca6e4c4bfbed958c09a1af0d`.

## Checklist
- [ ] Test dashboard on the owner's Android phone.
- [ ] Test task creation, editing, status, and handover.
- [ ] Test notes/tags and progress persistence.
- [ ] Test reports and backup/restore.
- [ ] Verify separation from EarnReferIndia.
- [ ] List remaining issues as BLOCKED or NOT VERIFIED.
- [ ] Obtain owner approval before any publish/deploy action.

## Evidence boundary
The owner reported a blank white page in the previously downloaded APK. Source inspection found Vite's default root-relative asset paths; Capacitor Android loads from a local file origin. A relative base fix is committed in `vite.config.js` (commit `136cd9dc8254609bc0c345740cde980dfcbc18dd`). Corrected APK build is verified in run #53 (`49291131450`) and artifact `16753017825` is uploaded. Phone retest is still pending; CI success does not prove device behavior. CI success proves automated web tests/build and Android debug APK assembly/upload only. It does not prove APK installation, real-device behavior, file-picker round-trip, AI chat/memory/automation, or production readiness.

## Next action
Download the fresh artifact from run #53 (`49291131450`, artifact ID `16753017825`), install/update it on the Android phone, and retest. If the fresh APK still shows white, capture Android app crash/console evidence (or provide a screenshot/video) before making another code change. Then run and record the phone acceptance checklist. Do not claim 100% completion or publish/deploy before all required checks pass and the owner approves.


## Guruji profile image update (2026-12-14)
- Added an image element for `AI_Guruji_DP.png` to `src/App.jsx` and avatar styling to `src/styles.css`.
- Source uses the owner-supplied Dropbox shared URL with `raw=1`; the image itself is not bundled in the APK. The shared URL must remain accessible and the phone must be online.
- App commit: `c0c9a28351be75106780337f84c0f0c4527d3da8`; CSS commit: `6035101328d56a0640a5ff2e8a706a44d424e516`.
- [VERIFIED] CI build after these commits and APK artifact upload: run #53 (`49291131450`), artifact `16753017825`.
- **NOT VERIFIED:** image rendering on phone and dashboard real-device acceptance.
