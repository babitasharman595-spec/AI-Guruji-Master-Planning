# AI Guruji — Unified Runtime & Background Engine Blueprint

Status: IMPLEMENTATION PLAN ADDED; runtime NOT IMPLEMENTED
Scope: AI Guruji / ArunDIA only. Never connect EarnReferIndia resources.

## Goal

One owner dashboard coordinates the Android app, task pipeline, local/offline capability, optional online AI/search, and Telegram. Components report honest health states. No module may display ACTIVE until its health check succeeds.

## Proposed architecture

Android dashboard (Capacitor + React)
- UI, approvals, task assignment, run history, timers, connectivity state.
- Native Android bridge (Kotlin first; Java-compatible interfaces only where needed).
- Android WorkManager for deferrable/retryable background work. A foreground service is reserved for genuinely ongoing user-visible work and must show a persistent notification.
- Room/SQLite for durable local task records, event log, and sync outbox.
- WorkManager scheduler rehydrates pending work after app restart; force-stop restrictions are documented and tested.

Secure backend
- HTTPS API; owner authentication; role-based access.
- Telegram webhook and channel allow-list.
- Secret manager for bot and provider credentials.
- Idempotent event ingestion, bounded retries, dead-letter queue, audit log.
- No token or private key in APK, Git history, analytics, or client logs.

AI and research adapters
- Offline: local rules, cached knowledge and optional on-device model only after target-phone RAM/storage/thermal benchmark.
- Online: pluggable AI provider and search provider, configured only after owner selects/approves provider and secret storage.
- Every research item stores query, source URL, source date, retrieval time, summary, and confidence.
- Clearly label output as OFFLINE RULE, LOCAL CACHE, ON-DEVICE MODEL, or ONLINE SOURCE.

Telegram
- Central bot with server-side channel registry and least-privilege permissions.
- Default DRAFT-ONLY; owner approval required for public messages.
- Channel health is determined by authenticated test calls, not a static green badge.

## Unified pipeline states

NEW -> READY -> RUNNING -> WAITING_APPROVAL -> COMPLETE
Failure path: RUNNING -> RETRY_WAIT -> RUNNING; exhausted retries -> NEEDS_OWNER_REVIEW.
Every task records created_at, started_at, heartbeat_at, deadline_at, completed_at, worker/device identity, attempt count, and evidence references.

## Safety controls

- Global PAUSE and STOP controls.
- Per-task permission scope and channel allow-list.
- No money, wallet, betting, payment, or financial transaction workflows.
- No external messages, public posts, purchases, destructive edits, or permission changes without owner approval.
- Offline queue must not silently publish when connectivity returns; queued public messages remain approval-gated.
- Do not claim 24/7 operation: Android force-stop, battery optimization, network loss, and OS scheduling can delay work.

## Build order

1. Preserve current React dashboard and timer; add tests before changing existing behavior.
2. Add Room persistence and migration from existing localStorage export; never delete old app/data.
3. Add durable outbox, idempotency keys, retry/backoff, and conflict review.
4. Add native WorkManager adapter with constraints, backoff, cancellation, and startup recovery.
5. Add backend API skeleton and health endpoints, initially with all external connectors disabled.
6. Add Telegram webhook and channel registry using test channel and secrets.
7. Add online search/AI adapters after provider approval; add offline model only after device benchmark.
8. Add integrated dashboard health, pipeline, audit, and owner approval screens.
9. Run unit, integration, security, airplane-mode, force-stop/restart, duplicate-delivery, and real-device acceptance tests.
10. Build signed APK with a stable protected keystore; verify checksum and side-by-side install before rollout.

## Completion gates

A component is COMPLETE only after source, CI, integration test, and real-device evidence where applicable. Design documents and mock status values are not activation evidence. Overall project is not 100% until every required gate passes.
