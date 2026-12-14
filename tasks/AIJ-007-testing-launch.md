# AIJ-007 — Testing and launch readiness

- **Step:** 7 of 7
- **Status:** IN PROGRESS
- **Progress:** 15%

## Verified build evidence
- [x] Web validation tests and production web build pass in GitHub Actions run #40 (run ID `49287210419`).
- [x] Android debug APK assembled successfully.
- [x] Debug APK artifact `AI-Guruji-debug-APK` uploaded; artifact ID `16751655385`.
- [ ] Install the APK on the owner's Android phone and complete real-device acceptance tests.

## Checklist
- [ ] Test dashboard on the owner's Android phone.
- [ ] Test task creation, editing, status, and handover.
- [ ] Test notes/tags and progress persistence.
- [ ] Test reports and backup/restore.
- [ ] Verify separation from EarnReferIndia.
- [ ] List remaining issues as BLOCKED or NOT VERIFIED.
- [ ] Obtain owner approval before any publish/deploy action.

## Evidence boundary
CI success proves the automated web tests/build and Android debug APK assembly/upload only. It does not prove APK installation, real-device behavior, file-picker round-trip, AI chat/memory/automation, or production readiness.

## Next action
Owner installs the debug APK on the Android phone. Then run and record the phone acceptance checklist. Do not claim 100% completion or publish/deploy before all required checks pass and the owner approves.
