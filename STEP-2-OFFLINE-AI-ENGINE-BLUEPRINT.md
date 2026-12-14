# AI Guruji — Step-2 Offline AI Engine Blueprint
Date: 2026-12-14
Status: DESIGN COMPLETE; IMPLEMENTATION NOT YET VERIFIED
Deadline: NOT SET
Scope: AI Guruji only. EarnReferIndia remains separate.

## Audit result
GitHub Actions Run #99 (ID 49353473095) passed both jobs: web tests/build/headless Chromium render and Android debug APK build/SHA-256/artifact upload. This is CI evidence, not phone installation/runtime evidence.

Current source inspection:
- React/Vite + Capacitor Android app.
- Existing local task tracker, timer, safeStorage, local backup, export/restore, Health panel, trigger/ticket tracker.
- safeStorage uses localStorage when available and falls back to in-memory storage. In-memory fallback is not durable after app/process exit.
- App footer says data remains on this device and does not automatically sync to other devices/cloud.
- package.json has React, Capacitor, Vite only; no AI inference runtime, AI provider, search provider, Telegram API, or sync client.
- Platform states: Telegram NOT VERIFIED; WhatsApp/Facebook NOT CONNECTED.
- Android app ID: com.aiguruji.appnext.test. Preserve legacy app/data; do not uninstall.
- Phone install, runtime, offline behavior, model performance, background timer, and phone backup/restore remain NOT VERIFIED.

## Step-2 objective
Existing records and approved work must remain usable offline. Approved changes are queued locally. When online, AI/search can be routed to an approved cloud provider. When offline, a compatible on-device model and deterministic local tools should continue limited work. Sync occurs safely after reconnection.

## Architecture decision
1. **Durable local source of truth:** use a persistent Android database (Room/SQLite through a supported native Capacitor bridge or equivalent). UI reads local records first. Migrate existing safeStorage data without deleting or replacing the old app.
2. **Durable outbox:** every mutation stores event_id (UUID), entity_id, device_id, worker_id, timestamp, schema_version, sequence, payload hash, and sync state before network attempts. Retry with exponential backoff and idempotency keys. Never discard local data because upload failed.
3. **Conflict handling:** append-only events may merge safely. Do not apply blind last-write-wins to work orders, customer deliverables, permissions, payroll, or audit records. Conflicts become NEEDS_REVIEW for authorized human resolution.
4. **AI router:** online route uses only an approved provider and securely stored credentials. Offline route uses an installed LiteRT-LM model if compatible. If unavailable, deterministic local SOP search, checklists, classification, and validation remain available. Label output ONLINE AI / OFFLINE MODEL / LOCAL RULES / CACHED SEARCH.
5. **Search:** online web search only when connected. Offline search is limited to downloaded SOPs, customer-authorized files, and cached research; label cached results with their retrieval date. Never imply cached search is live.
6. **Device agents:** unique worker/device/app-instance identities, least-privilege permissions, visible activity, pause/stop, audit log. Agents may draft, classify, summarize, transcribe, and validate only within approved work orders. Public posts, external messages, purchases, payments, access changes, destructive edits, and deployment require owner approval.
7. **Cloud sync:** endpoint/auth provider not selected. No database, external account, paid service, or integration is to be activated without owner approval.

## Engine research
- LiteRT-LM is Google's current candidate for new on-device Android LLM work; its Kotlin API supports Android and the wider stack supports tool use and hardware acceleration.
- The older MediaPipe LLM Inference API is maintenance-only; do not start a new implementation on it.
- Models may be hundreds of MB or larger. First measure RAM, free storage, CPU/GPU/NPU support, heat, battery, Hindi quality, startup time, and latency on the actual TECNO handset and intended work devices. Compatibility is NOT VERIFIED.
- Keep model optional. Core local work must still function without an LLM.

## Two customer work orders (separate from core project)
1. **Customer 1 — BDG Game Team Fighter:** inspect visible UI, 30-second timer/panel and reported 404 only. Deliver neutral UI/technical report and safe software requirements. Do not operate betting, signals, wallet, deposits, wins/losses, or payout.
2. **Customer 2 — Telegram earning-group video:** inspect visible message flow/UI only. Deliver neutral technical report and safe workflow requirements. Do not create betting signals, predict outcomes, operate games, or handle money.
3. Create a third customer order only after actual requirements arrive. Keep media, data, credentials, and outputs isolated.
Source-video frame-by-frame checks and final customer deliverables remain NOT VERIFIED until the original videos are accessible and reviewed.

## Build sequence
A. Architecture/research — COMPLETE as documentation only.
B. Inspect target Android hardware and benchmark LiteRT-LM — NOT STARTED.
C. Add durable local database and safe migration — NOT STARTED.
D. Add durable outbox, retries, idempotency, and conflict review — NOT STARTED.
E. Add optional model runtime adapter behind a feature flag — NOT STARTED.
F. Add offline knowledge cache and stale-source labels — NOT STARTED.
G. Add device/work-order registry and approval gates — PARTIAL (blueprint only).
H. Test airplane mode, force-stop/restart, low storage, crash during sync, duplicate retries, conflict handling, backup/restore, Hindi output, heat/battery — NOT STARTED.
I. Select/configure cloud sync, search provider, AI provider, Telegram integration — BLOCKED pending explicit owner approval.

## Acceptance tests
- Existing records survive migration; no uninstall required.
- Airplane mode allows reading, creating/editing permitted tasks, and saving evidence.
- Force-stop/restart preserves records and pending outbox.
- Reconnection sync is idempotent; local data stays until acknowledged.
- Protected concurrent edits never silently overwrite; conflicts are reviewable.
- Offline model runs without internet on supported devices; unsupported devices use local deterministic fallback.
- Every output identifies its route (ONLINE AI / OFFLINE MODEL / LOCAL RULES / CACHED SEARCH).
- No external action without required approval.
- Real-phone backup/restore round trip passes.

## Current status
- Step-2 design/research: COMPLETE (documentation only).
- Step-2 code implementation: NOT STARTED.
- Offline task persistence: PARTIAL (localStorage; memory fallback not durable).
- Offline AI inference: NOT IMPLEMENTED.
- Search engine/provider: NOT CONNECTED.
- Multi-device sync: NOT IMPLEMENTED.
- Customer 1 and 2: scoped for separate intake; final reports NOT VERIFIED.
- Deadline: NOT SET.

## Sources checked 2026-12-14
- Android offline-first architecture: https://developer.android.com/topic/architecture/data-layer/offline-first
- LiteRT-LM: https://developers.google.com/edge/litert-lm
- LiteRT-LM Kotlin guide: https://github.com/google-ai-edge/LiteRT-LM/blob/main/docs/api/kotlin/getting_started.md
- MediaPipe LLM API maintenance notice: https://ai.google.dev/edge/mediapipe/solutions/genai/llm_inference/android

## Controls
No EarnReferIndia resources accessed. No paid service, external integration, database, account, deployment, public posting, or purchase activated. No customer betting or financial transaction functionality.


## Customer video review addendum — 2026-12-14
- Customer 1 `VID-20261214-WA0002.mp4`: 404 message “Betting for the current issue has stopped” observed at approx. 91 seconds. Visible UI finding VERIFIED; backend root cause NOT VERIFIED. See separate Dropbox Paper customer report.
- Customer 2 `1000019729.mp4`: Telegram channel header, pinned message, templated posts, and related-group links observed. Ownership/authenticity and posting automation NOT VERIFIED. See separate Dropbox Paper customer report.
- Both customer reviews are PARTIAL; scope excludes betting signals, game operation, and financial handling.
