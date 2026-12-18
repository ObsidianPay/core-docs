---
id: intro
title: Developers
sidebar_label: Overview
slug: /developers
description: The two Obsidian Pay APIs, where they live, and how to make a first request.
---

# Developers

Obsidian Pay has two APIs, for two kinds of integration:

| API | For | Base URL | Authenticate with |
| --- | --- | --- | --- |
| **[Obsidian Pay API](/api/core/obsidian-pay-api)** | Apps acting for a signed-in person: accounts, wallets, transactions, cards, disputes, terminals | `https://obsidianpay.bz/api/v1` | `Authorization: Bearer <access token>` |
| **[Payments API](/api/gateway/obsidian-pay-payments-api)** | Merchants taking payments on their site, refunds, webhooks | `https://orion.obsidianpay.bz` | `api-key: <your API key>` |

Both are in the **[API reference](/api/core/obsidian-pay-api)**, where you can send real requests
from the page: open an endpoint, fill in its fields and your token or key, and press **Send API
Request**.

:::tip Try it against test data

The reference sends to the [sandbox](./sandbox.md) unless you choose Production in its server list.
Production requests are real, and can move real money.

:::

## How it fits together

```mermaid
flowchart LR
  A[Your app] -->|Bearer token| C[Obsidian Pay API<br/>obsidianpay.bz/api/v1]
  M[Merchant server] -->|api-key| G[Payments API<br/>orion.obsidianpay.bz]
  G --> C
  C --> L[(Ledger)]
```

The Obsidian Pay API is the platform itself. The Payments API sits in front of it for merchants: it
creates payments, sends the customer to our checkout page, and tells the merchant how each ended.
Both settle in the same ledger, where every balance and transfer is recorded in **JDX**, worth
exactly 1 BZD.

## A first request

```bash
# 1. Sign in
curl -X POST https://obsidianpay.bz/api/v1/Users/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"..."}'

# 2. Use the access token
curl https://obsidianpay.bz/api/v1/Users/<userId>/balance \
  -H 'Authorization: Bearer <accessToken>'
```

```json
{
  "data": {
    "totalBalance": 250.00,
    "availableBalance": 200.00,
    "currency": "BZD"
  }
}
```

## Where to go next

| If you want to | Read |
| --- | --- |
| Test without real money | [Sandbox](./sandbox.md) |
| Sign in and call a protected route | [Authentication](./authentication.md) |
| Understand response and error shapes | [Conventions](./conventions.md) |
| Handle the 403 that asks for a code | [Step-up verification](./step-up.md) |
| Send, deposit or withdraw money | [Transactions](./transactions/overview.md) |
| Take payments on a website | [Payments API](./payments-api.md) |
| Hear how payments ended | [Webhooks](./webhooks.md) |
| Look up an error code | [Error reference](./reference/errors.md) |
| See what changed | [Changelog](./reference/changelog.md) |

## Support

Include the `traceId` from any error response when you contact support. It identifies the exact
request in our logs.
