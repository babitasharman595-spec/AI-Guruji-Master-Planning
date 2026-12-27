# 30s / 1m Period Synchronization Monitor

Status: isolated implementation on a feature branch; not connected to a live provider or Telegram.

- Keeps 30-second and 60-second checks separate.
- Requires provider-supplied current period and latest result.
- Requires a provider-specific check that the result belongs to the immediately previous period.
- Rejects stale results, future timestamps, misaligned period starts, and missing provider validation.
- Emits only SYNCED/BLOCKED status. It does not invent BIG/SMALL predictions or claim predictive accuracy.
- No endpoint, credentials, channel IDs, webhook, production setting, or user data is changed.

Activation still requires a verified official feed adapter, clock/period-ID contract, test fixtures, and a private Telegram delivery test with Owner-approved credentials.
