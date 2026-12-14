# AI Guruji — Engine & Connector Activation Audit
Date: 2026-12-14
Status: AUDIT COMPLETE; ACTIVATION NOT COMPLETE
Deadline: NOT SET
Scope: AI Guruji only. EarnReferIndia is excluded.

## Verified repository baseline
- Repository: babitasharman595-spec/AI-Guruji-Master-Planning, branch main.
- package.json contains React 18.3.1, ReactDOM 18.3.1, Capacitor Android/Core 7, Vite 6.0.5.
- No AI inference runtime, model provider, search provider, Telegram API client, durable sync client, or backend SDK is declared in package.json.
- GitHub code search for Java, Telegram, LiteRT-LM, connector, and AI router returned no matching source files in the default-branch code index. This does not prove there are no generated Java files inside transient CI build folders; no persistent Java engine implementation was located.
- Existing app functions are a local task tracker, timer/trigger/ticket tracker, safeStorage, export/restore, and a Health/status panel.
- Existing safeStorage can fall back to in-memory storage; that fallback is not durable after process exit.
- App status labels Telegram NOT VERIFIED; WhatsApp/Facebook NOT CONNECTED. No online/offline AI engine is active in the app.

## Latest CI evidence checked
- Run #102, ID 49354293576: Web tests/build/headless Chromium render PASSED.
- Run #102 Android debug APK job FAILED at Assemble debug APK.
- Failure cause from job log: Maven Central HTTP 429 Too Many Requests while resolving Android Gradle plugin dependencies (including error_prone_annotations, dagger, jose4j, slf4j-api, Kotlin stdlib and others).
- This is an external dependency rate-limit failure, not evidence that the app code compiled successfully into an APK.
- SHA-256 and artifact upload steps were skipped because APK assembly failed.

## Activation matrix
| Component | Status | Evidence / next action |
|---|---|---|
| React dashboard | PARTIAL | Web build/test passes; phone acceptance pending |
| Existing timer / Auto trigger | PARTIAL | App-runtime timer exists; Android background suspension is not verified |
| Durable local database | NOT IMPLEMENTED | Replace localStorage/memory fallback with SQLite/Room-backed persistence and migration |
| Durable outbox / safe sync | NOT IMPLEMENTED | Add event IDs, idempotency, retries, conflict review, and offline queue |
| Offline LLM | NOT IMPLEMENTED | Benchmark actual TECNO handset, then add optional LiteRT-LM adapter behind feature flag |
| Online AI provider | NOT CONNECTED | Select provider and configure credentials securely; do not expose keys |
| Online market search | NOT CONNECTED | Add approved search provider and dated source records |
| Offline knowledge search | PARTIAL | Local SOP/cache design only; implementation pending |
| Telegram connector in app | NOT CONNECTED / NOT VERIFIED | Bot/API integration and secure webhook configuration pending |
| WhatsApp / Facebook connectors | NOT CONNECTED | Official APIs, permissions, and approval pending |
| Multi-device worker/device agents | NOT IMPLEMENTED | Device registry and scoped agent architecture documented only |
| Java/Kotlin native engine | NOT LOCATED IN REPOSITORY | Current Capacitor Android project is generated during CI; no persistent custom Java/Kotlin engine source was found in code search |
| Cloud sync/backend | BLOCKED | No backend selected; owner approval and threat model required |
| Autonomous background worker | NOT VERIFIED | No always-on service or scheduler demonstrated; current timer requires app runtime |

## Safe execution order
1. Fix/retry CI dependency resolution with controlled Gradle retry/backoff and dependency caching; do not change signing/package identity casually.
2. Inspect repository source tree and add a durable local database with safe migration and tests.
3. Implement durable outbox, idempotent sync, retry/backoff, and conflict review.
4. Add offline knowledge cache and route labels (OFFLINE MODEL / LOCAL RULES / CACHED SEARCH).
5. Benchmark supported on-device LLM on actual target Android hardware before adding model download/runtime.
6. Add optional online AI and search adapters with credentials in secret storage, never source code.
7. Add Telegram and other official connectors one by one, with scoped permissions and test accounts.
8. Add worker/device registry, visible activity, per-worker isolation, pause/stop, audit records, and approval gates.
9. Test airplane mode, force-stop/restart, low storage, duplicate sync, conflict handling, Hindi output, thermal/battery use, and real-device APK install/restore.
10. Enable Auto mode only for explicitly approved low-risk tasks after all acceptance tests pass.

## Approval and safety boundaries
- The owner's request to continue and activate systems is recorded.
- This audit does not grant or exercise paid purchases, new paid subscriptions, public posting, mass messaging, external access changes, or data sharing.
- Credentials must be entered through secure provider sign-in or secret storage, not pasted into chat or committed.
- Agents may draft, classify, summarize, search approved public sources, and validate approved work orders. External messages, public posts, purchases, payments, destructive edits, deployments, and permission changes remain approval-gated.
- Do not connect EarnReferIndia resources to this project.

## Current result
- Audit: COMPLETE.
- Web CI: VERIFIED PASS for Run #102.
- Android APK: BLOCKED by Maven Central HTTP 429 for Run #102.
- Offline AI / online AI / market search / Telegram / WhatsApp / Facebook / durable sync: NOT ACTIVE.
- Auto mode: PARTIAL (existing in-app timer only; no autonomous background agent verified).
- Overall activation: NOT COMPLETE.
- Next step: make Android build reproducible, then implement persistence/outbox before adding AI engines and connectors.
