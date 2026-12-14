# AI Guruji — Master Tracker

**Project:** AI Guruji (separate project)  
**Repository:** babitasharman595-spec/AI-Guruji-Master-Planning  
**Default branch:** main  
**Last tracker update:** 2026-12-14

## Non-negotiable work rules
1. **One task = one ticket = one file** under `tasks/`.
2. Before starting any task, read this tracker and that task's file. Continue from the first incomplete step; never restart completed work without a recorded reason.
3. When work changes, update only the matching task file and this tracker.
4. Record evidence, status, progress, and the exact next action. Never mark work VERIFIED without a test or visible evidence.
5. Keep AI Guruji completely separate from EarnReferIndia. Do not connect, edit, import, or use EarnReferIndia code, pages, database, login, credentials, keys, deployments, or data.
6. No paid service, billing, external database/auth, integrations, publishing, or deployment without the owner's approval.
7. Never put passwords, API keys, tokens, recovery codes, or private personal data in this public repository.

## Seven-step roadmap

| Step | Ticket | Work | Status |
|---|---|---|---|
| 1 | AIJ-001 | Separate workspace and repository | PARTIAL — repository exists; remaining workspace/file separation checks not fully evidenced |
| 2 | AIJ-002 | AI Studio planning | PAUSED — not a prerequisite for continuing the existing dashboard |
| 3 | AIJ-003 | Phone-first planning dashboard | PARTIAL — dashboard and local tracker/backup code exist; mobile acceptance tests remain |
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — tags/filter, backup-import validation, and local-storage recovery protection implemented; GitHub Actions run `49286314346` (run #26) passed; real-device and backup round-trip tests BLOCKED pending an authorized browser/device session |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — local JSON backup/restore code exists; restore and separation tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | NOT STARTED |

## Current position
**Current step: Step 4 — complete real mobile-browser acceptance and backup export/import round-trip.**

Recent repository changes:
- `src/App.jsx`: added comma-separated task tags, tag display, and tag filtering.
- `src/styles.css`: added responsive tag-entry, tag display, and filter styling.
- **VERIFIED:** GitHub Actions run `49284927077` (run #10) completed successfully; checkout, Node setup, dependency installation, and application build all passed. This run is associated with the latest tracker commit, which includes the tag changes.

## Next action
Obtain an authorized AI Guruji-only browser/device session, then test task creation, tag filtering, timer/status updates, reload persistence, and backup restore. **VERIFIED:** the latest timer-fix commit passed GitHub Actions run `49285411497` (run #17); checkout, Node setup, dependency installation, and application build all succeeded. A timer edge-case fix is committed: leaving IN PROGRESS automatically stops and records the timer. Backup restore now validates the backup envelope and task records before replacing local data; backup-validation code passed run `49285680137` (run #22); local-storage recovery protection passed run `49286056509` (run #25) and validation/double-read fix passed run `49286314346` (run #26): checkout, dependency installation, and application build all passed. Desktop Commander currently reports no connected devices, so mobile browser and backup-file round-trip acceptance remain blocked. Do not deploy under EarnReferIndia or use paid services. Do not ask the owner to search files or send screenshots.

## Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner for screenshots or repeat manual file discovery.
- Give the owner only a concise result when there is a genuine blocker or a completed, evidence-backed milestone.
- Update the matching ticket and this tracker after verified work.
