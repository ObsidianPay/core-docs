---
id: refunds
title: Refunds
description: Give money back to a customer, in full or in part, from your Obsidian Pay balance.
---

# Refunds

You can give back all or part of a payment, as many times as you need, up to the payment's amount.

:::info Refunds come from your balance

A refund is paid from your business's **Obsidian Pay balance**. If your balance doesn't cover it, the
refund fails with `insufficient_balance` and nothing moves: add funds and refund again. So if you
withdraw everything regularly, keep enough back for refunds.

:::

Our fee on the original payment is **not** returned.

## Online payments and payment links

- **Dashboard:** open the payment and choose **Refund**. Enter the amount (or **All**) and, if you
  like, a reason the customer sees.
- **API:** `POST /refunds` with the `payment_id`, the `amount` in minor units and an optional
  `reason`. [Reference](/api/gateway/create-a-refund).

```bash
curl -X POST https://orion.obsidianpay.bz/refunds \
  -H 'api-key: <your API key>' -H 'Content-Type: application/json' \
  -d '{ "payment_id": "pay_…", "amount": 500, "reason": "Damaged item" }'
```

The `refund_succeeded` and `refund_failed` [webhooks](./webhooks.md) tell your server how it ended.

## Card taps and in-app purchases

Purchases made by tapping a card, or in the Obsidian Pay app, didn't go through the payments API, so
they have no `payment_id`. Refund them by the purchase's **reference** from your Obsidian Pay account:

- **Dashboard:** **Refunds → Refund a purchase**.
- **API:** `POST /refunds/reference` with `reference_id`, `amount`, `currency` (`BZD` or `USD`), an
  optional `reason`, and an optional `refund_id` of your own: asking again with the same one never
  refunds twice. Read one back with `GET /refunds/reference/{refund_id}`.
  [Reference](/api/gateway/refund-by-reference).

These refunds don't appear in the dashboard's refund list and don't send webhooks. They show in your
Obsidian Pay account, and the customer's.

## When a refund fails

| `error_code` | Meaning |
| --- | --- |
| `insufficient_balance` | Your Obsidian Pay balance doesn't cover it. Add funds and refund again. |
| `exceeds_remaining` | It's more than what's left of the payment after earlier refunds. |
| `purchase_not_settled` | The payment can't be refunded yet: it's still held, or disputed. |
| `purchase_reversed` | A dispute already gave the customer their money back. |
| `purchase_not_found` | No such purchase was paid to your business. |
| `payment_not_refundable` | The payment didn't succeed, so there's nothing to refund. |
