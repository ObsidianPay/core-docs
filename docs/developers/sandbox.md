---
id: sandbox
title: Sandbox
description: Test copies of both Obsidian Pay APIs, with test keys, accounts and codes.
---

# Sandbox

The sandbox is a test copy of both APIs. It has the same paths, fields, responses and error codes,
with test data: no real money moves and no real card is charged. Build your integration against it,
then switch the base URL and keys to go live.

| API | Sandbox | Production |
| --- | --- | --- |
| Payments API | `https://sandbox.obsidianpay.bz` | `https://orion.obsidianpay.bz` |
| Obsidian Pay API | `https://sandbox.obsidianpay.bz/api/v1` | `https://obsidianpay.bz/api/v1` |

The [API reference](/api/core/obsidian-pay-api)'s request tester sends to the sandbox unless you
choose Production in its server list.

## Payments API

### Keys

Anyone can use these shared keys:

| Key | Value |
| --- | --- |
| API key (secret) | `snd_shared_sandbox_key` |
| Publishable key | `pk_snd_shared_sandbox_key` |
| Signing key | `whsec_shared_sandbox_signing_key` |

Because they're shared, anyone can see what's made with them. For your own payments and webhooks,
create your own keys on the sandbox's console at [sandbox.obsidianpay.bz](https://sandbox.obsidianpay.bz),
or with an API call:

```bash
curl -X POST https://sandbox.obsidianpay.bz/sandbox/merchants \
  -H 'Content-Type: application/json' \
  -d '{ "name": "My test store", "webhook_url": "https://example.com/webhooks/obsidianpay" }'
```

The answer has your API key, publishable key and signing key. They aren't shown again. To change the
webhook URL later, `POST /sandbox/merchant` with your own API key in `api-key`.

### The web SDK

Use the same SDK, pointed at the sandbox:

```js
const hyper = Hyper('pk_snd_…', { customBackendUrl: 'https://sandbox.obsidianpay.bz' })
```

### Paying

Confirming a payment sends the customer to the sandbox's checkout page. Any card number and name
work; the one-time code decides what happens:

| Code | The payment |
| --- | --- |
| `123456` | `succeeded` |
| `000000` | `failed`, with `error_code` `declined` |
| `999999` | `failed`, with `error_code` `expired` |
| anything else | `failed`, with `error_code` `card_not_verified` |

The customer then returns to your `return_url`, signed exactly as in production, and the webhook
is sent and signed the same way. A payment left on the checkout page expires after 15 minutes.

### Refunds

Refunds succeed straight away unless the request triggers a failure:

| Request | Result |
| --- | --- |
| More than what's left of the payment | `failed`, `exceeds_remaining` |
| `reason` contains `insufficient` | `failed`, `insufficient_balance` |
| `reason` contains `pending` | `pending`, then `succeeded` after 10 seconds, with a webhook |
| By reference, `reference_id` contains `missing` | `failed`, `purchase_not_found` |
| By reference, `reference_id` contains `unsettled` | `failed`, `purchase_not_settled` |

## Obsidian Pay API

| | |
| --- | --- |
| Shared test accounts | `ana@sandbox.obsidianpay.bz` and `ben@sandbox.obsidianpay.bz` |
| Password | `sandbox-password` |
| Authenticator code | Always `123456` |
| A merchant to pay | `mer_meridian` |

Or [register](/api/core/register) your own: new accounts are verified straight away, with a BZ$500
balance and a card.

Your user ID, which the user and transaction endpoints take, is the access token's `sub` claim in
production. Sandbox tokens aren't JWTs, so the sandbox's login answer adds a `userId` field instead.

What behaves differently from production:

- **Deposits** arrive after about 5 seconds, as if the bank transfer came in.
- **Escrow** windows are minutes, not hours or days: 2, 5 or 10 minutes by tier.
- **Withdrawals** make no bank transfer.
- **Card taps** answer `403`: they need a real terminal and chip.
- **The shared accounts** are rebuilt every hour, and can't be deleted.

## Limits

The sandbox keeps a limited amount of data and clears the oldest first. Requests are limited per IP
address. Webhooks only go to public `https` addresses.
