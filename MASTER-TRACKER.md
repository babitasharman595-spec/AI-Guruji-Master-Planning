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
| 3 | AIJ-003 | Phone-first planning dashboard | PARTIAL — dashboard, task timer, local save, and JSON backup code exist; mobile acceptance tests remain |
| 4 | AIJ-004 | Tags, task manager, and progress tracking | PARTIAL — basic task list/status/timer/progress exist; tags, filtering, and full acceptance tests remain |
| 5 | AIJ-005 | AI chat, memory, and automation plan | NOT STARTED |
| 6 | AIJ-006 | Separate reports, files, and backup | PARTIAL — local JSON backup/restore code exists; separate reports and restore acceptance tests remain |
| 7 | AIJ-007 | Test, verify, and prepare launch | NOT STARTED |

## Current position
**Current step: Step 3 — finish and test the existing dashboard.**

The current repository contains a working-build React/Vite dashboard and task tracker. The previous GitHub Actions build passed (run 49252672270). This is build evidence only; it does not prove real-device mobile behavior, persistence read-back, or backup restoration.

### Next action
Run the existing app in an AI Guruji-only mobile preview/runtime and execute the mobile acceptance checks. Do not use the EarnReferIndia Vercel team or any EarnReferIndia resources. If no free, separate preview/runtime is available, keep the mobile test marked BLOCKED and continue with repository-level checks without asking the owner to search files manually.

### Handover rule for AI
- Read this tracker and the current ticket before work.
- Continue from the first incomplete step; do not ask the owner for screenshots or repeat manual file discovery.
- Give the owner only a concise result when there is a genuine blocker or a completed, evidence-backed milestone.
- Update the matching ticket and this tracker after verified work.
