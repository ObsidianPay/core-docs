---
title: Changelog
sidebar_label: Changelog
---

# Changelog

Behaviour changes that affect API consumers. Newest first.

## 2026-12-18

### A sandbox

Both APIs now have a test copy at `https://sandbox.obsidianpay.bz`, and the API reference's request
tester uses it by default. See [Sandbox](../sandbox.md).

### New API base URL

The Obsidian Pay API is served from **`https://obsidianpay.bz/api/v1`**. Paths are unchanged:
`https://obsidianpay.bz/api/v1/Users/login` and so on.

### Refunds

- Merchants can refund all or part of a payment, several times, up to its amount, through the
  [Payments API](../payments-api.md) and the dashboard. Refunds are paid from the merchant's
  Obsidian Pay balance; one it doesn't cover fails with `insufficient_balance`.
- Card taps and in-app purchases can be refunded by their ledger reference:
  `POST /refunds/reference` on the Payments API.
- Refunds appear in transaction history as type `REFUND`.
- A dispute settled in the buyer's favour now returns only what the merchant hasn't already
  refunded.

### Online card payments

- Cards have an `online` block: online payments on or off, how they're confirmed (an emailed code,
  an authenticator), their own limits, and automatic stops. See [Cards](../cards.md#online-payments).
- New endpoints: `PUT /api/v1/cards/{cardId}/online`, `PUT /api/v1/cards/{cardId}/online/limits`,
  `POST /api/v1/cards/{cardId}/online/unfreeze`.
- Transactions carry a `channel`: `APP`, `TAP`, `CHECKOUT` or `SYSTEM`.

### Accounts

- `GET /api/v1/Users/me/deletion` and `DELETE /api/v1/Users/me`: people can delete their own
  account once nothing is left to settle. See [Users](../users.md#delete-the-account).
- Card activation locks for 15 minutes after five wrong numbers (`core::tessera::activate::locked`,
  429).

### Card activity

`GET /api/v1/cards/{cardId}/transactions` lists a card's own transactions with their refunds and
reversals, and every transaction now carries the `cardId` that made it (absent when no card did).

### Disputes

- `POST /api/v1/Transaction/{referenceId}/dispute` opens a dispute again. It was switched off by
  mistake.
- `POST /api/v1/Transaction/dispute/resolve` is retired. Arbitrators resolve with
  `POST /api/v1/Dispute/{caseId}/resolve`, which settles the money and closes the case together.

### Platform status

`GET /api/v1/status` reports maintenance: `UP`, `READ_ONLY` or `CLOSED`, with a message and
schedule. See [Health and status](../health.md#platform-status).

## 2026-09-16

### Balance checks are atomic

Spend checks now run in the same database lock as the ledger write.

- Concurrent payments can no longer overdraw an account. Whichever fit the balance
  succeed; the rest are refused.
- **A refused payment creates nothing.** There is no `referenceId` and no entry in
  transaction history. Previously a refusal could leave a `FAIL` record.
- Insufficient balance still arrives as `400` under the operation's `initiate::fail`
  code.

One exception: a protected transfer that covers the amount but not the fee still
settles to `FAIL`, because the fee is only known after the gas tier is resolved.

### Idempotency keys are scoped per account

Internally, the reference identifying a transaction is now derived from the sending
account and the key together. Two accounts using the same key no longer collide.

`referenceId` is still an opaque identifier in every response, including `202`
responses. No client change is required. Do not derive or parse it.

### Loosening a card spend cap requires two-factor

`PUT /api/v1/cards/{cardId}/limits` now refuses a loosening change from a user with no
authenticator enrolled, with the new code `core::gatekeeper::enrol::required` (403).

- Loosening means raising a cap or clearing one to `null`.
- Tightening is unchanged: lowering a cap or setting a first one never prompts.
- Every other step-up gated endpoint still lets unenrolled users through.

Clients must not show a code prompt for this code. Route the user to enrolment, then
retry. See [Step-up verification](../step-up.md).

### `SELF` transactions are refused

The `SELF` transaction type had no settlement path and left funds reserved
indefinitely. It is now refused at the boundary. No REST endpoint sends it.
