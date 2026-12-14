# AI Guruji — Master Tracker

**Project:** AI Guruji (separate project)  
**Repository:** babitasharman595-spec/AI-Guruji-Master-Planning  
**Default branch:** main  
**Last tracker update:** 2026-12-14

## Non-negotiable work rules
1. One task = one ticket = one file under `tasks/`.
2. Continue from the first incomplete step; never restart completed work without a recorded reason.
3. When work changes, update only the matching task file and this tracker.
4. Record evidence, status, progress, and exact next action. Never mark VERIFIED without a test or visible evidence.
5. Keep AI Guruji completely separate from EarnReferIndia. Do not connect, edit, import, or use EarnReferIndia code, pages, database, login, credentials, keys, deployments, or data.
6. No paid service, billing, external database/auth, integrations, publishing, or deployment without the owner's approval.
7. Never put passwords, API keys, tokens, recovery codes, or private personal data in this public repository.

## Seven-step roadmap

| Step | Ticket | Work | Status |
|---|---|---|---|
| 1 | AIJ-001 | Separate workspace and repository | PARTIAL — repository exists; remaining workspace/file separation checks not fully evidenced |
| 2 | AIJ-002 | AI Studio planning | PAUSED — not a prerequisite for continuing the existing dashboard |
| 3 | AIJ-003 | Phone-first planning dashboard | PARTIAL — dashboard and local tracker/backup code exist; mobile acceptance tests remain |
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — tags/filter, backup validation, and local-storage recovery protection implemented; automated tests and web build pass in run `49289066818`; real-device and file-picker tests remain unverified |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — local JSON backup/restore code exists; restore round-trip and separation tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | ERROR / FIX IN PROGRESS — owner reported blank white screen on installed APK; relative-asset fix committed; corrected APK build and artifact upload verified in run `49289066818`; phone retest pending |

## Current position
**Current step: Step 7 — recover Android launch. Owner reported a blank white screen. A likely build-configuration cause was identified: Vite's root-relative assets for Capacitor's local `file://` origin. Fix committed (`vite.config.js` sets `base: './'`). Corrected APK build and upload are verified; real-phone retest is pending.**

Recent verified milestone:
- **VERIFIED:** GitHub Actions run #40, ID `49287210419`, completed successfully.
- Seven automated tracker data test cases and the web application build passed.
- Android debug APK assembled and uploaded as artifact `AI-Guruji-debug-APK` (artifact ID `16751655385`).
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49287210419
- This verifies CI tests/build and APK assembly/upload only; it did not verify phone installation. Owner's blank-screen report is now tracked as an actual device failure. The relative-asset fix is committed. New run `49289066818` completed successfully: web tests/build, Android assembly, and APK upload passed. Fresh artifact ID `16752921553` (SHA-256 `933b56e2d7959056cf3e9a74cf770351bc5b88efee6dd560b07bf6af323503f9`). This still does not verify phone installation or dashboard rendering.

## Next action
Continue from Step 7 without restarting prior work. Download the fresh APK artifact from run `49289066818` (artifact ID `16752921553`), install/update it on the phone, and retest. If it remains white, collect device-side crash/console evidence before changing code again. Then verify backup export/import and workspace separation. Do not deploy under EarnReferIndia or use paid services.

## Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner for screenshots or repeat manual file discovery.
- Give a concise result only when there is a genuine blocker or completed, evidence-backed milestone.
- Update the matching ticket and this tracker after verified work.
