---
id: webhooks
title: Webhooks
description: The events the Payments API sends to your server, and how to check their signature.
---

# Webhooks

Set your endpoint in the dashboard under **Settings → Payment settings**, optionally with a basic-auth
username and password. We `POST` a JSON event to it whenever a payment or refund changes.

## The event

```json
{
  "merchant_id": "merchant_…",
  "event_id": "evt_…",
  "event_type": "payment_succeeded",
  "content": {
    "type": "payment_details",
    "object": {
      "payment_id": "pay_…",
      "status": "succeeded",
      "amount": 1500,
      "currency": "BZD",
      "reference_id": "…",
      "metadata": { "order_id": "1042" }
    }
  },
  "timestamp": "2026-12-14T10:00:00.000Z"
}
```

`content.object` is the whole payment (or refund), the same as reading it from the API returns.

| `event_type` | `content.type` |
| --- | --- |
| `payment_succeeded`, `payment_failed`, `payment_processing` | `payment_details` |
| `refund_succeeded`, `refund_failed` | `refund_details` |

## Check the signature

The `X-Webhook-Signature-512` header is the hex **HMAC-SHA512 of the raw request body**, keyed with your
signing key. Compute it over the bytes you received, before parsing the JSON, compare in constant time,
and refuse anything that doesn't match.

```js
import crypto from 'node:crypto';

// raw = the request body exactly as received (a Buffer); key = your signing key
function validWebhook(raw, header, key) {
  const expected = crypto.createHmac('sha512', key).update(raw).digest('hex');
  return !!header && header.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(header), Buffer.from(expected));
}
```

With Express, read the raw body for this route: `express.raw({ type: 'application/json' })`.

## Deliveries and retries

- Reply `2xx` quickly. Anything else is retried, so the same event can arrive more than once: use
  `event_id` (or `payment_id` plus `status`) to process each change once.
- Every delivery, and its response, is on the dashboard's **Webhooks** page, where you can send one
  again. The same is in the API: [list events](/api/gateway/obsidian-pay-payments-api).
- A webhook is the reliable signal. A customer may never return to your site, but the webhook still
  arrives.
