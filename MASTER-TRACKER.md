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
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — tags/filter, backup validation, local-storage recovery protection, and five automated validation tests implemented; GitHub Actions run #33 passed; real-device and file-picker tests remain blocked/unverified |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — local JSON backup/restore code exists; restore round-trip and separation tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | NOT STARTED |

## Current position
**Current step: Step 4 — continue code-level verification and coverage; real mobile-browser and backup file-picker acceptance remain blocked.**

Recent verified milestone:
- **VERIFIED:** GitHub Actions run #33, ID `49286625343`, completed successfully.
- Checkout, Node setup, dependency installation, five tracker data validation tests, and application build all passed.
- Workflow: https://github.com/babitasharman595-spec/AI-Guruji-Master-Planning/actions/runs/49286625343
- This verifies automated validation and build only; it does not verify real mobile browser behavior or backup export/import through a file picker.

## Next action
Continue from Step 4 without restarting prior work. Review the current app and test coverage for compatibility and data-loss risks; add automated coverage where useful. Real mobile-browser and file-picker round-trip acceptance require an authorized AI Guruji-only browser/device session. Do not deploy under EarnReferIndia or use paid services.

## Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner for screenshots or repeat manual file discovery.
- Give a concise result only when there is a genuine blocker or completed, evidence-backed milestone.
- Update the matching ticket and this tracker after verified work.
