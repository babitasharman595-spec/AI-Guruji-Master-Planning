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
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — tags/filter, backup validation, and local-storage recovery protection implemented; seven automated test cases and web build passed in run #40; two additional malformed-input test groups added in commit `73d1fa84ea0bf5d60b0b77a8487adfe7241ab4e9`; their CI result is pending; real-device and file-picker tests remain unverified |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — local JSON backup/restore code exists; restore round-trip and separation tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | ERROR / FIX IN PROGRESS — owner reported blank white screen on installed APK; Vite/Capacitor root-relative asset-path issue identified and relative-path fix committed; rebuild and phone retest pending |

## Current position
**Current step: Step 7 — recover Android launch. Owner reported a blank white screen. Root cause identified in build configuration: Vite emitted root-relative assets for Capacitor's local `file://` origin. Fix committed (`vite.config.js` sets `base: './'`); corrected APK build and real-phone retest are pending.**

Recent verified milestone:
- **VERIFIED:** GitHub Actions run #40, ID `49287210419`, completed successfully.
- Seven automated tracker data test cases and the web application build passed.
- Android debug APK assembled and uploaded as artifact `AI-Guruji-debug-APK` (artifact ID `16751655385`).
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49287210419
- This verifies CI tests/build and APK assembly/upload only; it did not verify phone installation. Owner's blank-screen report is now tracked as an actual device failure. The relative-asset fix is committed and its new CI build is pending.

## Next action
Continue from Step 7 without restarting prior work. Verify build run `49289066818` for the relative-asset fix, download that run's fresh APK, replace the previous install and retest the phone. Then verify backup export/import and workspace separation. Do not deploy under EarnReferIndia or use paid services.

## Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner for screenshots or repeat manual file discovery.
- Give a concise result only when there is a genuine blocker or completed, evidence-backed milestone.
- Update the matching ticket and this tracker after verified work.
