# AI Guruji — Master Tracker

**Project:** AI Guruji (separate project)  
**Repository:** babitasharman595-spec/AI-Guruji-Master-Planning  
**Default branch:** main  
**Last tracker update:** 2026-12-14

## Non-negotiable work rules
1. Continue from the first incomplete step; never restart completed work without a recorded reason.
2. Record evidence and exact next action. Never mark VERIFIED without a test or visible evidence.
3. Keep AI Guruji completely separate from EarnReferIndia.
4. No paid service, billing, external database/auth, integrations, publishing, or deployment without owner approval.
5. Never put passwords, API keys, tokens, recovery codes, or private personal data in this public repository.

## Seven-step roadmap

| Step | Ticket | Work | Status |
|---|---|---|---|
| 1 | AIJ-001 | Separate workspace and repository | PARTIAL — remaining workspace/file separation checks not fully evidenced |
| 2 | AIJ-002 | AI Studio planning | PAUSED |
| 3 | AIJ-003 | Phone-first planning dashboard | PARTIAL — mobile acceptance remains |
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — implementation and regression CI pass; real-device and file-picker acceptance remain NOT VERIFIED |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — restore round-trip and separation tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | IN PROGRESS — Run #60 APK build/upload verified; phone retest pending |
| 8 | AIJ-008 | Fix React JSX white screen; add resilient storage, backup/restore, Health screen, startup watchdog, and APK checksum | IN PROGRESS — patch committed to main; CI and Android device acceptance pending |

## Current position
Latest previously verified position: Run #60 (49294993591) passed web tests/build and Android debug APK assembly/upload. AIJ-008 changes are newer and are not yet verified. Artifact 16754651433 is available. Phone installation, dashboard rendering, and Guruji image loading remain NOT VERIFIED. Do not claim project completion.

## Latest verified build — 2026-12-14
- **VERIFIED:** GitHub Actions run #60, ID 49294993591: tracker validation tests, web build, Android debug APK assembly, and artifact upload all succeeded.
- **VERIFIED:** timer-integrity regression test rejects a task with both startedAt and endedAt.
- **VERIFIED:** artifact AI-Guruji-debug-APK, ID 16754651433, size 3,759,135 bytes; SHA-256 8b035c42c463309cc48cc2a35ba0a61fd3a5196e3ef588c160d468336ce298cf.
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49294993591
- **NOT VERIFIED:** phone installation, blank-screen resolution, dashboard behavior, and Dropbox avatar loading.

## AIJ-008 — White screen and data safety fix
- **IMPLEMENTED:** Vite automatic JSX runtime, ES2019 build target, and version constant `1.1.0`.
- **IMPLEMENTED:** safe storage wrapper with memory fallback, retained backup snapshots (maximum 3), corrupt-data copy, and backup recovery.
- **IMPLEMENTED:** Health panel reports app version, startup, storage, save, internet, and Telegram/WhatsApp/AI as NOT CONNECTED.
- **IMPLEMENTED:** text backup, copy, and pasted-backup restore controls for Android WebView.
- **IMPLEMENTED:** six-second startup watchdog and APK SHA-256 workflow step.
- **PENDING VERIFICATION:** seven storage tests, full CI build, APK install-over-existing-app, offline behavior, persistence, and backup round-trip on Android.

## Existing profile image implementation
- **IMPLEMENTED IN SOURCE:** App displays the Dropbox-shared AI_Guruji_DP.png; CSS styles the circular avatar.
- The app references the shared image URL directly, so phone internet and link accessibility are required. Image loading is NOT VERIFIED.

## Next action
Run the AIJ-008 GitHub Actions workflow, inspect the seven storage tests and APK SHA-256, then install the new APK over the existing app without uninstalling. Verify task persistence, offline rendering, Health statuses, and text backup/restore. Do not claim 100% until all required real-device tests pass.

## Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner to repeat manual file discovery.
- Give concise results grounded in evidence.
- Update the matching task file and this tracker after verified work.