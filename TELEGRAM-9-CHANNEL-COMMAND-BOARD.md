# AI Guruji — Telegram Command Board & 9-Channel Launch Blueprint

Status: DESIGN RECORDED; Telegram provisioning NOT YET VERIFIED
Owner approval: channel naming concept accepted for preparation; actual public channel creation and posting remain account-permission actions.
Scope: AI Guruji / ArunDIA only. EarnReferIndia is excluded.

## Recommended 9-channel board

| # | Proposed channel title | Suggested username (availability NOT checked) | Purpose |
|---|---|---|---|
| 1 | ArunDIA Official | @ArunDIA_Official | Owner-approved announcements and canonical updates |
| 2 | ArunDIA AI Lab | @ArunDIA_AILab | AI engine experiments and test notes |
| 3 | ArunDIA Market Watch | @ArunDIA_MarketWatch | Public market and product research summaries |
| 4 | ArunDIA Work Hub | @ArunDIA_WorkHub | Approved work orders and task progress |
| 5 | ArunDIA Tech Desk | @ArunDIA_TechDesk | Technical notices and troubleshooting |
| 6 | ArunDIA Learning Hub | @ArunDIA_Learning | Training and Hindi-first learning material |
| 7 | ArunDIA Updates | @ArunDIA_Updates | Release notes and project progress |
| 8 | ArunDIA Research Desk | @ArunDIA_Research | Dated research briefs with source links |
| 9 | ArunDIA Team Connect | @ArunDIA_Team | Team coordination; use private channel by default |

Usernames are suggestions only; Telegram availability and ownership must be checked inside Telegram before adoption.

## Bot model

Recommended: one central bot named **ArunDIA Control Bot** (suggested username @ArunDIAControlBot; availability NOT checked) connected to a secure backend, with a channel registry mapping each channel to its chat_id and allowed actions. This is safer and easier to maintain than nine separate bots. If independent bot identities are later required, add them only after a separate security review.

A bot token is a password-equivalent secret. Create it using Telegram's official BotFather, then store it in backend secret storage. Never commit it to GitHub, APK assets, logs, or chat messages. Add the bot as an administrator only to channels where it needs to publish, granting the minimum required rights.

## DP / avatar creative direction

Create a consistent family of 9 square 1024x1024 avatars:
- Shared identity: premium deep-navy background, clean gold-and-cyan linework, central abstract ArunDIA neural-orbit mark; no real-person portrait unless separately approved.
- Official: central seal / check mark.
- AI Lab: neural network node.
- Market Watch: magnifying glass over a simple chart.
- Work Hub: connected task nodes.
- Tech Desk: circuit and wrench motif.
- Learning Hub: open book with a small light beam.
- Updates: broadcast bell / signal waves.
- Research Desk: magnifier and document.
- Team Connect: three linked abstract circles.
Keep all text minimal and readable at small Telegram avatar size. These are design specifications, not uploaded Telegram photos yet.

## Safe launch sequence

1. Owner creates/owns the nine channels in Telegram, or explicitly confirms existing channel links and admin rights.
2. Create the central bot through BotFather; save token in secure backend secret storage.
3. Add bot to the intended channels with only required admin permissions.
4. Backend webhook validates Telegram secret token, validates channel allow-list, logs message IDs, and rejects unknown destinations.
5. Start in DRAFT-ONLY mode. Owner reviews every message before public posting.
6. Run a private test channel message; verify delivery, duplicate prevention, retry behavior, and audit log.
7. Enable scheduled/public auto-post only after explicit owner approval and successful end-to-end tests.

## Required configuration (never commit values)

- TELEGRAM_BOT_TOKEN — secret storage only
- TELEGRAM_WEBHOOK_SECRET — secret storage only
- TELEGRAM_ALLOWED_CHAT_IDS — server-side allow-list
- TELEGRAM_WEBHOOK_URL — HTTPS endpoint
- Per-channel posting policy and approval mode

## Acceptance criteria

- [ ] Nine real channels exist and ownership/admin rights are verified.
- [ ] Bot identity and token are securely configured (token never exposed).
- [ ] Bot can read required channel updates and publish only to allow-listed channels.
- [ ] One private test post per channel is confirmed by message ID.
- [ ] Duplicate/retry test passes.
- [ ] Unauthorized channel ID is rejected.
- [ ] Audit log records who approved each post and delivery result.
- [ ] Owner approves transition from DRAFT-ONLY to any auto-post mode.

## Current blockers

Telegram account/channel permissions, exact channel IDs, BotFather-created bot, secure backend endpoint, and secret storage are not yet available in this repository evidence. Therefore no real Telegram channel or bot is claimed active.


## Owner request: combined All News Telegram channel (proposed channel #10)

Requested concept: one Hindi-first channel that brings together important news across categories, rather than scattering general news across the specialist project channels.

Proposed title: **ArunDIA All News**
Suggested username: **@ArunDIA_AllNews** (availability NOT checked; not created).

### Editorial scope
- India: national, state, civic/public-service and policy updates.
- World: major international developments.
- Business, science, technology, AI, education, jobs, health/public-health notices, environment, weather/disaster alerts, and sports.
- Local/regional news only when the location and date are clear.
- Exclude rumours, unverified forwards, fabricated screenshots, investment tips, betting/gambling promotions, and sensational claims.

### Publishing safeguards
1. Each item must show publication date/time, source name, and a direct source link.
2. Prefer primary/official sources for government, safety, weather and emergency notices; use multiple reputable independent sources for developing or disputed stories.
3. Mark developing reports as **UNCONFIRMED / DEVELOPING** until corroborated; never present allegations as established fact.
4. Separate facts from analysis; include a short correction/update note if a source revises its report.
5. Do not copy full articles, paywalled text, or copyrighted images. Publish a short original summary and link to the source.
6. Start in **DRAFT-ONLY** mode. No public auto-post until owner approval, channel ownership, bot permissions, source checks, and test delivery are verified.

### Acceptance checks
- [ ] Channel created by owner and exact public/private link recorded.
- [ ] Bot admin rights are minimum-required and verified.
- [ ] News categories and language policy approved.
- [ ] Source, date/time, link, verification label, and correction trail appear in every post.
- [ ] Private test post and audit log verified.
- [ ] Public posting mode explicitly approved by owner.

Status: **REQUEST RECORDED; channel NOT CREATED; bot NOT CONNECTED; news feed NOT LIVE.**
Deadline: **NOT SET**.
