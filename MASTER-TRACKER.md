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

## AIJ-008 — APK install conflict investigation (2026-12-14)
- **VERIFIED:** Run #82 artifact ID 16760314945 contains app-debug.apk (4,121,833 bytes), SHA-256 `1f8eb7955520131cc7dff8811b8492a3a33dc778f87119aaa11b5009e3e7c9ac`.
- **VERIFIED:** Run #83 artifact ID 16761387606 contains app-debug.apk (4,121,831 bytes), SHA-256 `24d233266e05c312544b4a6c37102391cd3fae7bd3a8dfbdbc0d5cdd545cd314`.
- **VERIFIED:** Both APKs use package ID `com.aiguruji.app`, but their embedded Android Debug signing certificate SHA-256 fingerprints differ: Run #82 `BB:1C:5E:A0:47:FB:6C:48:DF:41:D8:88:59:1F:30:C4:23:CD:B8:36:81:60:31:61:8A:32:D8:03:22:89:8B:E8`; Run #83 `BF:42:53:8C:2A:7F:D7:C9:4F:63:D0:16:B6:79:2D:88:D8:05:12:6A:38:CF:FD:46:CA:BF:17:35:7B:38:48:AA`.
- **ROOT CAUSE VERIFIED FOR RUN #82 → #83:** Android refuses an in-place update because the same package ID is signed with different certificates. Workflow generates a fresh Android project on each ephemeral GitHub runner; no persistent keystore/signing configuration is present in the repository. The old private signing key cannot be reconstructed from the APK certificate.
- **BLOCKED:** Updating the already-installed Run #82 app in place is not possible unless its original private keystore is recovered. Do not uninstall the old app or delete its data.
- **NEXT SAFE PATH (approval required before changing package identity):** Keep the old app installed; use the app's text backup/export to preserve user data, create a successor build with a new application ID for side-by-side installation, then restore the text backup into the successor. Alternatively, if the original keystore is found, configure it as a protected GitHub secret and continue same-package updates.
- **NOT VERIFIED:** Which exact build is currently installed on the user's phone; this diagnosis is conclusive for Run #82 APK versus Run #83 APK.


## AIJ-008 — Approved safe parallel-install continuation (2026-12-14)
- Owner command `/Continue` authorizes continuing with the safe parallel-install path; preserve the existing app and its data.
- Successor Android application ID selected: `com.aiguruji.appnext` (distinct from existing `com.aiguruji.app`).
- This allows side-by-side installation and does not overwrite/uninstall the old app. It does not automatically migrate private app storage; use the old app's built-in text backup/export and restore it in the successor after installation.
- **PENDING:** commit application ID change, CI validation, APK build, artifact download and signing/package verification, then real-phone install and restore acceptance.


## PAGE-3 Trigger Timer + PAGE-4 Ticket Tracker — 2026-12-14
- **IMPLEMENTED / CI PENDING:** Added a separate persisted trigger/ticket state key so existing master task records are not overwritten.
- **IMPLEMENTED:** Trigger interval selector supports 5, 15, and 30 minutes; Manual and Auto modes; start/stop; trigger event timestamps; next-trigger countdown; trigger history.
- **IMPLEMENTED:** Speed-Gap is defined transparently as actual trigger timestamp minus scheduled target timestamp (positive = late; negative = early).
- **IMPLEMENTED:** A 30-minute elapsed-time check records whether Step-2 output exists. Empty Step-2 output keeps ticket BLOCKED and Step-3 disabled.
- **IMPLEMENTED:** Step-2 output, ticket status, timer settings, trigger history, and page receipt status persist in local storage through the existing safeStorage wrapper.
- **TESTS ADDED:** Unit tests cover 5/15/30-minute deadlines, invalid intervals, positive/negative Speed-Gap, Step-2 gating, and the 30-minute check threshold.
- **PARTIAL / NOT VERIFIED:** GitHub Actions validation for the new commits is running; Android APK build and real-phone timer/auto-trigger/restore behavior are not yet verified. The 30-minute check is app-runtime based and requires the app to remain active; background execution while Android suspends the app is not verified.
- **NEXT:** Confirm the latest workflow run passes; inspect APK package ID and artifact; then test on the phone without removing the existing app.


## AIJ-008 — Latest continuation checkpoint (2026-12-14)
- **VERIFIED:** Latest inspected commit `24e8980ccf61ddf589371b8814ada2e91fe69501` changes Capacitor application ID to `com.aiguruji.appnext.test` for side-by-side installation. This is configuration evidence; APK package identity still requires artifact inspection.
- **VERIFIED:** GitHub Actions run #95, ID `49319821910`, completed successfully for the inspected commit; both jobs passed: Web tests and build, and Android debug APK build.
- **VERIFIED:** Artifact `AI-Guruji-debug-APK`, ID `16768454020`, size 3,765,300 bytes, not expired at checkpoint; expiry `2027-03-14T15:18:00Z`.
- **NOT VERIFIED:** APK embedded package ID/signature inspection, installation on the owner's phone, runtime, offline behavior, timer/trigger behavior, and backup/restore round-trip.
- **NEXT:** Inspect the APK artifact's embedded package ID and signing details; preserve the existing app and its data. Then continue with the first incomplete Telegram integration task. No Telegram bot response or live worker is claimed.


## Latest continuation checkpoint — 2026-12-14 (supersedes older APK checkpoint)
- **VERIFIED:** Run #95 artifact ID `16768454020` was downloaded and inspected.
- **VERIFIED:** APK embedded package ID is `com.aiguruji.appnext.test`, a distinct package from the legacy `com.aiguruji.app`; this supports side-by-side installation without uninstalling the old app.
- **VERIFIED (certificate metadata):** APK contains a v1 `META-INF/CERT.RSA` certificate identified as Android Debug. Certificate SHA-256 fingerprint: `09:95:DF:57:49:B3:11:70:15:8A:66:82:7B:03:4D:4A:C2:57:89:9C:03:E5:0F:5D:67:AC:95:86:73:83:1E:87`. Full APK signature-scheme verification and comparison with the old installed app certificate are NOT VERIFIED.
- **NOT VERIFIED:** Installation on the owner's phone, runtime, offline behavior, timer/trigger behavior, backup/restore round-trip, and Telegram bot response.
- **IMPORTANT:** Preserve the legacy app and its data. Do not instruct the owner to uninstall it.

## Human workforce plan — 2026-12-14
- **DOCUMENTED / PLANNED:** Added `WORKFORCE-15-DEVICE-PLAN.md` (commit `b0539d65e61d5afd529f81d9bbc9a894073a8543`).
- Initial team: 5 office-based workers, 15 devices total, provisionally 3 devices per worker; 8-hour daily work target.
- Training: 7 days; following 15 days assigned to a defined work scope. No recruitment/training/work-allocation fee charged to workers.
- AI device agents are intended to guide training, assist approved repetitive tasks, track progress/errors, and support offline local tasks with safe synchronization after reconnecting.
- Worker records, individual access, separate work orders, device assignments, approvals, privacy safeguards, and payroll access controls are specified.
- **NOT IMPLEMENTED / NOT VERIFIED:** Worker accounts, 15-device fleet, bots, offline model, payroll module, training workflow, and employment compliance review.
- Deadline: NOT SET. Owner approval required before purchasing devices/services, enabling external integrations, or deploying automation.


## 15-device Auto Coordinator — design checkpoint (2026-12-14)
- **DOCUMENTED:** Added `15-DEVICE-AUTO-COORDINATOR-BLUEPRINT.md` (commit `d3c2a75acb20c00dbd08b57e405d360f5c669284`).
- Defines owner panel, work coordinator, device agent, offline local queue, safe reconnect sync, audit log, worker/device mapping, work-order states, permission levels, pause/stop, and acceptance tests.
- **NOT IMPLEMENTED / NOT VERIFIED:** Device agent, scheduler, offline model, cloud sync endpoint, workforce UI, worker accounts, device fleet, Android background execution, and end-to-end automation.
- Existing app remains a local task tracker; it is not yet an autonomous multi-device coordinator.
- Deadline: NOT SET. No purchase, paid service, deployment, or external publishing authorized.


## Step-2 AI Studio + Offline Engine — master recheck (2026-12-14)
- **VERIFIED:** Latest repository commit containing the 15-device blueprint triggered GitHub Actions Run #99 (ID `49353473095`); both jobs passed: Web tests/build/headless Chromium render and Android debug APK assembly/SHA-256/artifact upload.
- **VERIFIED:** Existing app source contains local task tracking, timer, safeStorage, local backups, backup export/restore, Health panel, and trigger/ticket tracker.
- **VERIFIED:** `safeStorage` uses localStorage when available and in-memory fallback when it is not. In-memory fallback is not durable across process exit.
- **VERIFIED:** App footer says records stay on this device and do not automatically sync to another device/cloud. Platform panel still shows Telegram NOT VERIFIED and WhatsApp/Facebook NOT CONNECTED.
- **VERIFIED:** package.json has React, Capacitor, and Vite only; no AI runtime, AI provider, search provider, Telegram API, or sync client dependency.
- **RESEARCHED:** Android offline-first guidance recommends a persistent local source of truth, queued writes, network-aware sync, and conflict resolution. Google AI Edge recommends LiteRT-LM for new on-device LLM work; older MediaPipe LLM Inference API is maintenance-only.
- **DECISION:** Step-2 architecture/research documentation is COMPLETE. LiteRT-LM is the candidate local inference engine, subject to handset and worker-device compatibility benchmarks. No runtime added yet.
- **NOT IMPLEMENTED / NOT VERIFIED:** durable local DB, offline AI model, local search index, sync outbox, conflict review, cloud sync endpoint, AI provider, Telegram, and real-device airplane-mode behavior.
- **CUSTOMER WORK ORDERS:** Customer video 1 (BDG Game Team Fighter UI/30-second panel/404) and video 2 (Telegram earning-group UI/message flow) have safe analysis scopes documented separately. Source-video frame-by-frame review and customer deliverables remain NOT VERIFIED. No betting or money operations.
- **Deadline:** NOT SET. External provider, database, paid tools, publishing, deployment, and account changes remain blocked pending owner approval.
- Full design: `STEP-2-OFFLINE-AI-ENGINE-BLUEPRINT.md`.


## Customer video evidence + latest CI recheck (2026-12-14)
- **VERIFIED:** Located source videos in the user's Library and reviewed sampled frames at approximately 1 fps.
- **Customer 1:** `VID-20261214-WA0002.mp4`, approx. 133.34 sec, 576×1280. **VERIFIED:** At approx. 91 sec, visible UI message reads: “404 Betting for the current issue has stopped.” Also observed a floating Team Fighter panel, running/pause state, configuration screen, overlapping UI, and clipped labels. **NOT VERIFIED:** backend/root cause; no source code, request/response, or server logs. Review is UI-only; no wagering/money operation.
- **Customer 2:** `1000019729.mp4`, approx. 114.64 sec, 576×1280. **VERIFIED:** Telegram header “Earning Group Family 30s”, approx. 3.9K subscribers at capture, pinned-message strip, repeated templated posts, and links to related 1-minute/3-minute groups and an official-channel destination. **NOT VERIFIED:** ownership, link authenticity, automation, and delivery. Betting/return claims were not validated or reproduced.
- **VERIFIED:** Two separate Dropbox Paper customer reports created under `/Paper Docs`: Customer 1 BDG UI Technical Review; Customer 2 Telegram Group UI Technical Review. Both are PARTIAL and ready for customer review; backend/authentication checks remain outstanding.
- Customer 1 Paper: https://www.dropbox.com/scl/fi/r155f4eph19tjlukolld9/Customer-1-BDG-Game-UI-Technical-Review-Safe-Scope.paper?rlkey=x7fs2dxyt44kkgmvx1hn2o996&dl=0
- Customer 2 Paper: https://www.dropbox.com/scl/fi/u8hy6umazwr5hjqf20ngv/Customer-2-Telegram-Group-UI-Technical-Review-Safe-Scope.paper?rlkey=vbav2nebcjyc67jobvkvwoax8&dl=0
- **VERIFIED:** Master Step-2 Paper blueprint updated to revision 2 and includes customer video findings.
- **CI Run #102:** Web tests/build/headless Chromium render PASSED. Android job FAILED on rerun due Maven Central HTTP 429 rate limiting while resolving `com.google.errorprone:error_prone_annotations:2.3.1` (and 8 similar dependency fetches). This is an external dependency-fetch failure; it does not prove an app source-code defect. No artifact is listed for Run #102. Prior Run #99 remains the latest fully successful two-job run.
- Deadline: NOT SET. Third customer scope not yet supplied.


## Owner handset compatibility pre-check (2026-12-14)
- Public device references identify TECNO KL8h as a MediaTek MT6835 / Dimensity 6300 class device with Android 14; public listings include a 4 GB RAM variant, and one Geekbench 7 report shows 3.53 GB memory.
- **PROVISIONAL:** Treat full local LLM inference as memory-constrained on this handset. First deliver durable offline records, queue, cached SOP/search, and deterministic local tools. Keep local LLM optional and benchmark only a small quantized candidate before adoption.
- **NOT VERIFIED:** Actual RAM variant/free storage, sustained CPU/GPU performance, thermal/battery behavior, LiteRT-LM compatibility, and Hindi response quality on this physical phone.
- Sources: Geekbench KL8h report https://browser.geekbench.com/v7/cpu/1025542 ; device listing https://soft9.us/devices/tecno/TECNO-KL8h ; KL8h listing https://device.report/tecno/KL8H


## Unified execution priority — 2026-12-14
- **OWNER DECISION:** One AI Guruji master pipeline. Background reliability is the primary workstream; Telegram is a parallel priority and must progress alongside it.
- **DOCUMENTED:** Added `UNIFIED-EXECUTION-QUEUE-BACKGROUND-TELEGRAM-2026-12-14.md` (new commit recorded in repository history). It defines background engine, durable storage/outbox, nine-channel Telegram registry, bot permissions, test receipts, dashboard approval gate, timers, and acceptance tests.
- **VERIFIED FROM SOURCE:** Existing app has app-runtime timers and Manual/Auto trigger code, but no proof of Android background execution.
- **VERIFIED FROM SOURCE:** Health screen still reports Telegram, WhatsApp, and AI Runtime NOT CONNECTED; package dependencies do not include Telegram API client or AI runtime/provider.
- **CURRENT VERIFIED AI GURUJI TELEGRAM CHANNELS:** 0. Nine channels are a target only; actual channel IDs, bot identities, admin permissions, and live post receipts are not present in the inspected source.
- **POLICY:** Do not create nine bots blindly. Confirm whether separate bots or one bot with per-channel admin rights is appropriate; keep tokens in secret storage. Auto-post remains OFF until channel ownership, permissions, content approval, and test receipts are verified.
- **DASHBOARD:** Prior image is conceptual only. Sample 9 active channels/15 devices/100% online are not telemetry. Owner approval remains pending before final UI lock/APK release.
- **TIMER:** Existing timer is app-runtime based; Android background operation remains NOT VERIFIED. Every task requires timestamps, heartbeat, elapsed time, deadline or NOT SET, status, and evidence.
- **NEXT:** Build durable local task persistence/outbox and Android background scheduler while implementing Telegram channel registry/API adapter in parallel; then live-test channels one by one after secure credentials and admin permissions are available.
- **Deadline:** NOT SET. Overall completion remains IN PROGRESS.


## New owner-directed continuation — Telegram board + unified engine (2026-12-15)
- **OWNER COMMAND:** Build missing components for a dedicated AI Guruji / ArunDIA system; keep continuing until all acceptance gates are verified. Telegram is a parallel priority alongside the primary background/runtime workstream.
- **ADDED TO REPOSITORY:** `TELEGRAM-9-CHANNEL-COMMAND-BOARD.md` (commit `7282f6eb0fa7ddf11fe6e5d838e587a7dc2fb912`). Includes nine proposed channel names, suggested usernames (availability unverified), a central-bot architecture, DP creative directions, least-privilege permissions, draft-only launch, and channel-by-channel acceptance tests.
- **ADDED TO REPOSITORY:** `UNIFIED-RUNTIME-BACKGROUND-ENGINE-BLUEPRINT.md` (commit `60df4ebd0eb22409d6082c7b370d1ba0afe2877d`). Specifies Kotlin/WorkManager, Room/SQLite, durable outbox, secure backend, Telegram webhook, AI/search adapters, audit/approval controls, and build order.
- **RECOMMENDATION INCLUDED:** Start with one central Telegram bot connected to all nine channels via a server-side allow-listed registry. Benefit: one token/identity to secure and rotate, fewer moving parts, shared audit trail, and simpler maintenance. Separate bots can be added later if a real requirement emerges.
- **PLUGIN DISCOVERY:** No Telegram connector was returned in the available plugin search. No Telegram channel or bot was created through this chat.
- **CURRENT STATUS:** Documentation ADDED; actual Telegram provisioning NOT VERIFIED; Java/Kotlin engine NOT IMPLEMENTED; secure backend NOT CONFIGURED; APK NOT BUILT from these new blueprints.
- **NEXT IMPLEMENTATION ORDER:** (1) inspect current Android project/build workflow and establish stable signing/build path; (2) implement local Room persistence and outbox; (3) add WorkManager scheduler and tests; (4) implement Telegram backend/webhook adapter and registry; (5) test each channel privately; (6) integrate dashboard telemetry; (7) produce APK and verify on handset.
- **DEADLINE:** NOT SET. Overall project remains IN PROGRESS; no 100% claim until real-device and live Telegram tests pass.


## Owner handset check and timer diagnosis — 2026-12-15
- **OWNER HANDSET EVIDENCE:** Owner supplied two screenshots. First showed a blank white app surface; second showed the AI Guruji Owner Control Center rendering with the top-level label “टाइमर रुका हुआ”, Telegram “NOT VERIFIED”, WhatsApp “NOT CONNECTED”, and a platform-check-pending label. This confirms that the second installed app can render the dashboard; it does not confirm background execution or live integrations.
- **SOURCE VERIFIED — MASTER TIMER:** `src/App.jsx` creates the initial master task with `startedAt: null`; the top status is derived from an active task. Therefore the stopped indicator is consistent with the current source defaults, not evidence of a handset hardware fault.
- **SOURCE VERIFIED — TRIGGER TIMER:** `src/TriggerTicketTracker.jsx` defaults to `running: false` and `mode: 'MANUAL'`. Its one-second clock and trigger checks run in the React app process.
- **SOURCE VERIFIED — STORAGE:** `src/storage.js` uses browser localStorage with an in-memory fallback and JavaScript setInterval auto-backup. The memory fallback is not durable after process termination.
- **NOT VERIFIED / NOT IMPLEMENTED:** No committed Android native project, Room/SQLite persistence, WorkManager scheduler, durable OS-level background execution, or actual Telegram connection is present in the inspected source/workflow. The CI workflow generates the Android project during the build.
- **IMAGE:** The dashboard loads its avatar from an external Dropbox URL and hides the image on load error. Reliable bundled/offline avatar rendering is NOT VERIFIED.
- **NEXT SAFE WORK:** (1) implement and test a clear owner-controlled master-timer start/resume/pause flow; (2) add durable Android-native persistence and WorkManager only after choosing a stable native-project generation strategy; (3) bundle the approved avatar locally and test offline; (4) verify app ID/signing compatibility against the existing handset installation before any update APK is offered.
- **APK GATE:** Do not tell the owner to uninstall the currently installed app. Do not issue an update APK until package ID and signing-certificate compatibility are verified; retain a separate install only if an explicitly labeled side-by-side test build is required and safe.
- **DEADLINE:** NOT SET. Project remains IN PROGRESS; no 100% completion claim.


## Business and social channel setup — 2026-12-15
- **USER-PROVIDED:** WhatsApp Business click-to-chat link `https://wa.me/919167352633`, labeled by user as “Message tour and travels”.
- **IMPLEMENTED IN SOURCE:** Added a WhatsApp Business card to the AI Guruji Owner Home Screen; clicking opens the supplied WhatsApp chat URL. UI status distinguishes a click-to-chat link from an actual WhatsApp Business API connection.
- **IMPLEMENTED IN SOURCE:** Added separate status cards for Telegram, Facebook Page, and Instagram.
- **DOCUMENTED:** Added `BUSINESS-SOCIAL-CHANNEL-REGISTRY.md` with setup, safety, and acceptance requirements.
- **NOT VERIFIED:** WhatsApp link opening on owner's installed phone; WhatsApp Business API/webhook/CRM integration.
- **BLOCKED / INPUT REQUIRED:** AI Guruji-specific Telegram link. The previously remembered `@EarnReferIndiaBot` and EarnReferIndia channels belong to a separate project and must not be reused here.
- **PENDING:** Facebook Page and Instagram business profile identities, official owner login, account permissions, and connection verification.
- **PLUGIN DISCOVERY:** Metricool is available as a social publishing/analytics connector, but is not connected. Connection is owner action. No publishing has been authorized.
- **NO PUBLIC ACTION:** No pages/accounts created, no public posts/messages sent, no permissions changed, no paid services activated.
- **NEXT:** Owner supplies AI Guruji Telegram link; confirms Facebook/Instagram Page/Profile or completes official sign-in; then test WhatsApp link on handset and connect selected social manager after approval.
- **DEADLINE:** NOT SET. Project remains IN PROGRESS.


## Verified continuation update — 2026-12-22 (GitHub read-only audit)

- **Repository:** `babitasharman595-spec/AI-Guruji-Master-Planning`; default branch `main`; repository is accessible and current session has push/admin permissions. This confirms GitHub access in this ChatGPT session only, not a connection from the Android app.
- **MAIN BUILD VERIFIED:** GitHub Actions run #248, ID `50908318259`, commit `ff842d173f236653691f6e498037fc048342d3c1`, completed successfully. The main-branch artifact `AI-Guruji-debug-APK`, ID `17483904743`, size 3,797,111 bytes, SHA-256 `c5c52b3b7c9b6d80ea219a53d21afd71a71a9acdd6fb72d076984ae5ef9256b8`.
- **SUCCESSOR APK TEST VERIFIED:** PR #28, branch `fix/appid-successor-install-2026-12-22`, commit `8b98b0a716e3ecb89354ce1d549ce9ea54d4fd11`; workflow run #249, ID `50978863500`, completed successfully. Web tests, tracker data validation, web build, headless Chromium render, Android debug APK assembly, SHA-256 print, and artifact upload all passed.
- **PR #28 ARTIFACT:** `AI-Guruji-debug-APK`, ID `17514051226`, size 3,797,386 bytes, SHA-256 `8f721a3a11e5976fe71e47bfd8d6636d955cbebeb10396fa7d5ce82b3b793bde`. Artifact is not expired; expiry 2027-03-22. The PR changes app ID from `com.aiguruji.appnext.test` to `com.aiguruji.appnext` to test side-by-side installation.
- **OWNER GATE:** PR #28 is OPEN and NOT MERGED. Its description explicitly says not to merge without Owner approval. No merge or production deployment was performed. Do not install over or uninstall the existing app until the owner has confirmed the intended test path and phone backup is available.
- **STEP-2 STATUS:** The repository contains a planning-output constant and a prior Gemini API ping test, but the documented evidence says the ping does not prove an in-app Gemini call or a completed Step-2 planning run. The dashboard's empty Step-2 field therefore remains a valid blocker. Step-3 stays BLOCKED until the actual required Step-2 output is entered and verified.
- **LOCAL DEVICE STATUS:** The dashboard reports local task engine RUNNING, 0 task records, 1 event log, LOCAL storage, and Page-02 save/read-back VERIFIED. These are user-supplied screen observations, not remote device telemetry. Actual current phone runtime, durable persistence after process termination, background timer execution, and restore-on-device remain NOT VERIFIED.
- **EXTERNAL CONNECTORS:** Telegram/WhatsApp/Facebook remain NOT CONNECTED or NOT VERIFIED in the supplied dashboard. No external message was sent and no connector was activated.
- **STALE TRACKER CORRECTION:** This file previously said “Last tracker update: 2026-12-14” and referenced Run #60 as latest. That historical checkpoint is superseded by the 2026-12-22 build evidence above. Earlier entries are retained as history, not deleted.
- **NEXT ACCEPTANCE ORDER:** (1) Owner review of PR #28 before any merge; (2) download and inspect APK package ID/signature, then install side-by-side only with explicit Owner direction and preserve old app/data; (3) verify Page-02 save/read-back, error recovery and backup/restore on the handset; (4) complete genuine Step-2 Gemini planning evidence and populate the ticket output; (5) keep Step-3 blocked until its gate passes; (6) verify local/background timer behavior and external connectors separately.
- **OVERALL STATUS:** IN PROGRESS. CI build success is not equivalent to phone acceptance, live AI integration, Telegram connection, or 100% project completion.


## Follow-up verification — 2026-12-22 (Run #250)

- **VERIFIED:** Documentation branch CI run #250, ID `50979366972`, commit `98c289a0f6d0d22e371751b86407ce9c528c992b`, completed SUCCESS.
- **VERIFIED:** Web tests and build job passed: tracker data validation, Vite build, and headless Chromium render.
- **VERIFIED:** Android debug APK job passed: Android project generation, asset sync, debug APK assembly, SHA-256 print, and artifact upload.
- **ARTIFACT:** `AI-Guruji-debug-APK`, ID `17514900259`, 3,797,108 bytes, artifact digest `sha256:7cd1767af3cc790aa6adeb3d0cf7e8132912385e15b33ea937d79b329804b142`, expiry 2027-03-22. This is the workflow artifact ZIP digest; it is not a separately verified embedded APK signature.
- **PR #29:** Documentation-only PR remains open/draft at this checkpoint; CI passing does not merge it. No production changes.
- **PR #21 SECURITY REVIEW:** Existing draft removes the unrestricted JavaScript-to-Termux command bridge. Latest inspected comments report an earlier CI pass but also identify that the physical-device security behavior and typed biometric-gated interface are not verified/implemented. Keep the security change separate; do not claim the Termux integration is secure or active.
- **PR #19 STEP-2 PREVIEW:** The code renders previously received Gemini planning text; its own description explicitly says it is not evidence of a Google AI Studio Build run. It does not satisfy the missing Step-2 ticket output gate.
- **PR #18 ENGINE RESTART:** Proposed change marks in-flight tasks interrupted rather than silently rerunning them. It remains an open change and requires current CI/merge review before it can be treated as part of main.
- **NEXT SAFE ACTIONS:** Inspect current checks and diffs for PRs #18, #19, #21, #28 and #29; prioritize security review and current CI evidence; preserve all open PRs until their owner gates and compatibility checks are satisfied. Continue to keep Step-3 blocked until genuine Step-2 evidence is supplied.


## Availability and pipeline evidence refresh — 2026-12-24 14:44 IST

- **VERIFIED — Vercel production:** Existing project `ai-guruji-demo`, deployment `dpl_1KLEvBx5U85fDnP96CyFS3nodCcw`, target `production`, branch `main`, commit `3f7b24145d4a042cce40d9b041978ead6dbf340a`, state `READY`. No deployment or restart performed.
- **VERIFIED — EarnReferIndia Supabase:** Project `ravksityhiteskvmwqmf` (`EarnReferIndia`) status `ACTIVE_HEALTHY`, PostgreSQL 17.12. No schema, RLS, or data changes performed in this check.
- **VERIFIED — latest inspected AI Guruji PR CI:** PR #31 head `449f7ca05967f4086cf4f3bd7577d1a97fc44a78`; workflow run #283 completed `success`. PR remains open and unmerged. Physical Android acceptance and accessibility permission/overlay execution remain NOT TESTED.
- **VERIFIED — latest inspected EarnReferIndia PR CI:** Telegram PR #29 head `e00076191d5b12da4fe0f0dbafc0074c0f3954ea`; Java Integration run #159 and Panel APK run #194 completed `success`. These runs validate Java/APK workflows, not Telegram delivery or the Telegram relay. PR #29 remains open and unmerged.
- **TICKET / OWNER / DUE DATE:** Existing project owner remains the repository/Project Owner. No new due date was supplied; due date remains `NOT SET`. Do not fabricate a deadline or reset any timer. Keep timestamps and evidence attached to the existing tracker.
- **STEP 1 — MASTER TRACKER + TIMER + ANDROID REMINDER:** Still IN PROGRESS. Source history documents app-process timers and localStorage fallback; durable Android background execution, process-death recovery, and handset reminder delivery remain NOT VERIFIED. Continue source-level tests and documentation independently; real-device acceptance is a separate dependency.
- **STEP 2 — AI GURUJI CORE:** IN PROGRESS. PR #31 CI pass is not physical-device acceptance. Step-2 planning/build evidence remains distinct from a static preview of prior Gemini text.
- **STEP 3 — AI AUTOMATION:** IN PROGRESS / dependent on core and secure connector verification. No live connector execution is claimed.
- **STEP 4 — FIRST PAPER OWNER + CUSTOMER GATE:** NOT VERIFIED in this check. Keep the gate closed until both required approvals/evidence exist; do not advance Step 2 work past the gate.
- **STEP 5 — EARNREFERINDIA:** Preserve the established order Vercel, Java/Android, GitHub. Current Vercel and CI evidence above does not authorize merge or production changes.
- **STEP 6 — BDG WINGO:** Separate scope remains only 30-second and 1-minute. Prediction-engine PRs are experimental; verified official results feed, exact issue synchronization, Telegram delivery, and Screen Capture/OCR acceptance remain NOT VERIFIED. Do not publish or imply prediction certainty.
- **STEP 7 — FINAL HANDOVER:** BLOCKED until earlier gates and evidence are complete.
- **NO-COST PATH:** Continue local unit tests, mock API fixtures, offline Room/SQLite and WorkManager design/tests, and read-only GitHub/Vercel/Supabase checks. Do not provision paid services or consume credits.
- **SAFETY / PIPELINE LOCK:** No deploy, merge, restart, production configuration change, Telegram post, data deletion, schema migration, or spend. Continue the same single Owner-approved pipeline in exact order: (1) Master Tracker + Timer + Android Reminder; (2) AI Guruji core; (3) AI automation; (4) First Paper Owner + Customer gate; (5) EarnReferIndia Vercel → Java/Android → GitHub; (6) BDG 30s + 1m with Screen Capture/OCR as a separate deliverable; (7) final handover. No parallel pipeline or project created.
- **CHECK LIMIT:** This is a point-in-time monitor, not an uptime guarantee. Current checked production deployment and database are healthy; no new outage was detected.

## Evidence refresh — 2026-12-31 14:44 IST

- PIPELINE LOCK — UNCHANGED: Continue the single approved pipeline in exact order: (1) Master Tracker + Timer + Android Reminder; (2) AI Guruji core; (3) AI automation; (4) First Paper Owner + Customer gate; (5) EarnReferIndia Vercel → Java/Android → GitHub; (6) BDG WinGo separately, only 30s + 1m, with Screen Capture/OCR as a distinct deliverable; (7) final handover. No stage is marked complete without acceptance evidence.
- VERCEL PRODUCTION — READY, NOT DEPLOYED: Existing ai-guruji-demo production deployment dpl_1KLEvBx5U85fDnP96CyFS3nodCcw remains READY; aliases include ai-guruji-demo.vercel.app; deployed commit 3f7b24145d4a042cce40d9b041978ead6dbf340a. Runtime error query for the last 24 hours returned no errors. Current GitHub main is newer (d506a473b54fd6a89732f0bad1693fa7a5d2d7d6, 2026-12-27); production has not been updated to that commit. This is version drift, not a confirmed outage. No deployment or restart performed.
- EARNREFERINDIA SUPABASE — HEALTHY: Project ravksityhiteskvmwqmf, status ACTIVE_HEALTHY, PostgreSQL 17.12.0.002. This database remains EarnReferIndia-only and must not be reused for AI Guruji. No database changes performed.
- MAIN CI — PASS: AI Guruji Build Check run #295 / ID 52081022396 for main commit d506a473b54fd6a89732f0bad1693fa7a5d2d7d6; Web tests/build and Android debug APK build both succeeded. Artifact AI-Guruji-debug-APK, 3,798,445 bytes, available (artifact ID 17964132841).
- NEW MERGED CORE CHANGE: PR #34 Guruji memory and auto-action engine merged 2026-12-27 as commit d506a473. It adds on-device memory and tool opening/search. Its PR description says physical-phone testing and a live Gemini request are not yet verified.
- CURRENT OPEN WORK / CI: PR #35 meeting-context fix: run #297 / ID 52929263531 PASS (web tests/build + Android debug APK); not phone-tested. PR #36 voice phone control: run #298 / ID 52930169767 PASS (web tests/build + Android debug APK); not phone-tested, and Owner approval remains required before merge/device-level activation. PR #33 30s/1m period-sync monitor: run #296 / ID 52643948764 PASS; still draft and live feed contract/private delivery test remain blockers. PR #12 timer/reminder tracker: run #292 PASS; Android exact-alarm/notification delivery and phone acceptance remain unverified. PR #31 floating accessibility agent remains open, not mergeable, and requires Owner approval plus physical-device acceptance.
- P0 OFFLINE ENGINE — OPEN: Issue #1 remains blocked on actual handset RAM/storage/thermal diagnostics and compatibility benchmark. Durable local persistence and durable queue/outbox must precede model adoption. No on-device inference acceptance evidence is recorded.
- P1 PROVIDERS / TELEGRAM — OPEN: Issue #2 remains blocked by the absence of a separate AI Guruji backend, authorized secure provider credentials, AI Guruji Telegram bot identity/token/admin permissions, and connector health tests. Do not reuse EarnReferIndia resources, request secrets in chat, spend credits, or post publicly.
- TICKETS / OWNERS / DUE DATES / TIMERS: Existing issue and PR identities preserved. No new assignees or due dates were verified in this check; due date remains NOT SET where absent. No timer was started, reset, or reassigned. The existing timer is still app-process based; Android background execution and reminder delivery remain NOT VERIFIED.
- SAFE CONTINUATION: Continue source-level regression checks and documentation evidence in the existing tracker branch; use free local/mock tests. External account provisioning, provider credentials, Telegram identity/permissions, handset measurements/acceptance, and Owner-gated merges remain escalations. No merge, deploy, production config change, schema/RLS change, Telegram post, deletion, or spend occurred in this check.
- CHECK LIMIT: Point-in-time status only; not a guarantee of uninterrupted uptime. No confirmed Vercel outage, Supabase degradation, or failed current CI was detected.
