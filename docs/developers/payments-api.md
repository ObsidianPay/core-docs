---
id: payments-api
title: Payments API
description: The merchant-facing API for taking payments, refunding them and following them with webhooks.
---

# Payments API

The Payments API is how a merchant's server takes Obsidian Pay payments. It's based on the
[Hyperswitch](https://github.com/juspay/hyperswitch) payments API: its request and response fields
work as documented there, and the [reference](/api/gateway/obsidian-pay-payments-api) lists every
endpoint a merchant can call.

| | |
| --- | --- |
| Base URL | `https://orion.obsidianpay.bz` |
| Web SDK | `https://websdk.obsidianpay.bz/HyperLoader.js` |
| Dashboard | `https://merchants.obsidianpay.bz` |

The step-by-step integration is in [Online payments](/merchants/online-payments), and a complete
working store is [ObsidianPay/demoshop](https://github.com/ObsidianPay/demoshop).

## Keys

| Key | Where | Header |
| --- | --- | --- |
| **API key** (secret) | Your server only | `api-key: <key>` |
| **Publishable key** (`pk_…`) | The browser, through the SDK | `api-key: pk_…`, with the payment's `client_secret` |

Calls with the publishable key must include the payment's `client_secret`; calls with your API key
must not. Your API key already says which merchant you are, so never send `merchant_id`.

## What's different on Obsidian Pay

- **One payment method:** Pay with Obsidian (`bank_redirect` / `local_bank_redirect`). The customer
  confirms on `checkout.obsidianpay.bz` with their card and a one-time code.
- **Currencies:** `BZD` and `USD`, amounts in minor units.
- **Capture:** automatic only. There's no separate capture.
- **No saved cards, mandates or recurring payments.**
- **Refunds** come from the merchant's Obsidian Pay balance, and card taps and in-app purchases are
  refunded by ledger reference with `POST /refunds/reference`. See [Refunds](/merchants/refunds).
- **Errors:** a failed payment's `error_code` is one of `card_not_verified`, `declined`, `expired`,
  `obsidian_gateway_configuration` or `obsidian_unavailable`. See
  [How a payment ends](/merchants/online-payments#how-a-payment-ends).

## Request shapes worth knowing

- `billing` and `shipping` are nested: `{ "address": { "line1": …, "city": …, "country": … },
  "email": … }`. A flat `{ "line1": … }` is refused.
- `order_details` takes your cart, one entry per line (`product_name`, `quantity`, `amount` as the
  unit price in minor units). It shows on the payment in the dashboard.
- `metadata` takes up to 50 keys, with values of up to 500 characters.

## The return URL's signature

When you have a signing key, the customer comes back to your `return_url` with `signature` and
`signature_algorithm=HMAC-SHA512` added. The signature is the hex HMAC-SHA512, keyed with your signing
key, of every other query parameter (yours included, URL-decoded), sorted by name then value and
joined as `name=value&name=value`.

```js
import crypto from 'node:crypto';

function validReturn(url, key) {
  const params = [...new URL(url).searchParams];
  const sig = params.find(([k]) => k === 'signature')?.[1];
  const signed = params
    .filter(([k]) => k !== 'signature' && k !== 'signature_algorithm')
    .sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : 1) : a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join('&');
  const expected = crypto.createHmac('sha512', key).update(signed).digest('hex');
  return !!sig && sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}
```

A valid signature proves the parameters came from us. Still confirm the payment from your server, or
wait for the [webhook](./webhooks.md), before shipping anything.

## Troubleshooting

| What you see | Likely cause |
| --- | --- |
| `Hyper is not defined`, or `HyperLoader.js` doesn't load | Wrong script URL, or your page isn't on HTTPS |
| `unknown field line1` when creating a payment | `billing`/`shipping` must be nested under `address` |
| Errors about `client_secret` | Publishable-key calls need it; API-key calls must not send it |
| Amounts 100 times too big or small | Amounts are in minor units everywhere: `1500` is 15.00 |
| Webhook signatures never match | You're signing a re-serialised body: use the raw bytes |
| The customer came back but the order shows unpaid | Expected until you've checked: fetch the payment or wait for the webhook |
