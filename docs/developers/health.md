---
id: health
title: Health
sidebar_label: Health
---

# Health and status

## Platform status

### `GET /api/v1/status`

Public. No authentication. What the platform allows right now, why, the message to show people,
and the schedule of any maintenance. Read it when your app starts and resumes, and show a banner
when it isn't `UP`.

```json
{
  "state": "READ_ONLY",
  "reason": "MAINTENANCE",
  "message": "Payments are paused while we upgrade. Back at 22:00.",
  "timeline": [],
  "nextChangeAt": "2026-12-20T04:00:00Z"
}
```

Not wrapped in the usual `data` envelope, and never cached. `reason` is `MAINTENANCE` or `UPGRADE`
(`null` when `UP`).

| `state` | What works |
| --- | --- |
| `UP` | Everything |
| `READ_ONLY` | Reading works; nothing that moves money. Those calls fail with `core::lightswitch::read_only` |
| `CLOSED` | Nothing but this route. Calls fail with `core::lightswitch::blackout` |

While the API itself is down for an upgrade, this route still answers, from a static copy.

## Health

### `GET /api/v1/Lightswitch`

Public. No authentication.

```json
{
  "status": "Up",
  "timestampUtc": "2026-09-16T14:00:00.0000000Z",
  "environment": "Production",
  "version": "1.4.2",
  "uptimeSeconds": 861204,
  "checks": {
    "database": { "status": "Up", "durationMs": 4 },
    "auth": { "status": "Up", "durationMs": 11 },
    "transactioncore": { "status": "Up", "durationMs": 7 }
  }
}
```

| Status | Meaning |
| --- | --- |
| `Up` | Healthy |
| `Degraded` | Responding, but slowly |
| `Down` | Unavailable |

The endpoint returns `200` when the platform is usable and `503` when it is not, so a
monitor can watch the status code alone.

`checks` covers the database, the identity provider and the ledger engine. If
`transactioncore` is down, reads may still work while payments fail.

This response is not wrapped in the usual `data` envelope.
