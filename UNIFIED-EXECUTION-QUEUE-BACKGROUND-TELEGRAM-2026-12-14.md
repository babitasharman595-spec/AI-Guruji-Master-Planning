# AI Guruji — Unified Execution Queue (Background + Telegram)
Date: 2026-12-14
Status: ACTIVE PLAN / IMPLEMENTATION NOT YET VERIFIED
Deadline: NOT SET
Scope: AI Guruji / ArunDIA only. EarnReferIndia resources and automations are excluded.

## Owner priority decision
Run one master project pipeline. Background reliability, durable local work records, dashboard, timers, and pipeline coordination are the primary workstream. Telegram is a parallel priority workstream and must progress alongside the core engine, not wait until the engine is finished.

## Source-based baseline (checked against main branch)
- `src/App.jsx`: local task tracker, timer controls, task events, safeStorage persistence.
- `src/TriggerTicketTracker.jsx`: 5/15/30-minute intervals, Manual/Auto trigger mode, event history, Step-2 gate and 30-minute check. It uses browser/app runtime timers.
- `src/Health.jsx`: currently reports Telegram NOT CONNECTED, WhatsApp NOT CONNECTED, AI Runtime NOT CONNECTED.
- `src/storage.js` (per existing tracker audit): localStorage with in-memory fallback; memory fallback is not durable across process exit.
- `package.json`: React, Capacitor, Vite; no Telegram SDK/API client, AI runtime/provider, search client, durable sync client or backend SDK found in declared dependencies.
- No verified Telegram channel registry, channel IDs, bot identities, Bot API connection, webhook, or posting receipt was found in the inspected source.
- Android background continuation is NOT VERIFIED. App timers must not be represented as Android background workers.

## Unified workstreams
### P0 — Background reliability and single pipeline (primary)
1. Inspect Android project/build workflow and make builds reproducible.
2. Add durable local database and migration while preserving current task data and export/restore.
3. Add durable local work queue/outbox, retry/backoff, idempotency, and conflict review.
4. Implement Android-supported scheduled/background work with visible status, pause/stop, battery/network constraints, and recovery after restart.
5. Connect dashboard timer/pipeline to persisted work-order events; show startedAt, elapsed, deadline, last heartbeat, last result, and evidence.
6. Test app backgrounding, screen lock, force-stop, reboot, airplane mode, low storage, and restore on physical devices.
Acceptance: work survives process restart and offline periods without duplicate/lost work; Android background execution is demonstrated on target phone. Until then status remains NOT VERIFIED.

### P1 — Telegram parallel priority
1. Create a Telegram channel registry with nine slots. Store channel title, @username or numeric chat ID, purpose, owner/admin confirmation, linked bot, posting permission, test-post receipt, automation status, and last verified timestamp.
2. Build one Telegram bot identity per approved channel OR use a shared bot with channel-specific admin rights if that is the safer supported design. Do not create nine bots blindly; choose after permissions and operating model are confirmed.
3. Add secure Bot API adapter; keep bot token in secret storage only, never source code, logs, reports, or chat.
4. Verify each channel independently: bot is present, administrator rights confirmed, test message posted only after owner approval, message ID/receipt recorded, and pause/stop works.
5. Auto-post only from approved content queue and schedule; default OFF until test posts and channel ownership/admin permissions are verified.
Acceptance: nine individual channel records each have a successful live test receipt and permission evidence. Target count is nine; current verified connected count is zero.

## Dashboard preview gate
- Existing dashboard design preview is conceptual only; its sample 9-channel, 15-device, 100%-online metrics are not real telemetry.
- Before final UI implementation, prepare 4–5 dashboard screen concepts using truthful states: Master Overview, Telegram Channel Registry, Work Pipeline/Timers, Background Health, and Worker/Device Management.
- Owner design approval is required before locking the final visual design and APK release.
- Do not display invented channel names, member counts, worker identities, online devices, success rates, or 100% statuses.

## Timer and checkpoint rules
- Work-cycle start reference: owner issued this instruction in chat on 2026-12-14; exact wall-clock start timestamp NOT independently captured.
- Every work order must record: createdAt, startedAt, lastHeartbeatAt, deadlineAt (or NOT SET), elapsed duration, status, evidence link, and blocker.
- Use existing in-app 5/15/30-minute timer only while app runtime is active; it is not proof of background execution.
- Background heartbeat must be implemented and tested before claiming unattended operation.
- Suggested review cadence: 15 minutes during active implementation, 30 minutes during stable monitoring. These are review targets, not currently scheduled jobs.
- Deadline: NOT SET.

## Parallel execution order
1. P0 build stability + source inspection.
2. In parallel: P1 channel registry schema and Telegram adapter design (no live API until secure bot token and channel admin rights are available).
3. P0 durable storage/outbox/background scheduler.
4. P1 live bot/channel tests one at a time, then expand to nine.
5. Dashboard concepts for owner approval; then implement approved design.
6. APK build, artifact/signature/package checks, side-by-side phone install, backup/restore, and full acceptance tests.

## Current status
- Unified priority and workstream plan: DOCUMENTED.
- Background execution: NOT IMPLEMENTED / NOT VERIFIED.
- Durable DB/outbox: NOT IMPLEMENTED.
- Telegram connected channels: 0 VERIFIED in AI Guruji source.
- Nine-channel target: PLANNED; actual channel names/IDs and admin rights NOT PROVIDED/NOT VERIFIED.
- Telegram bot identities and API: NOT CONNECTED.
- Dashboard concept: preview generated; owner approval PENDING.
- APK release: WAITING for approved design and implementation/CI acceptance.
- Overall completion: IN PROGRESS; not 100%.
