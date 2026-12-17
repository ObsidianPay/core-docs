---
id: webhooks
title: Webhooks
description: Hear how payments and refunds ended, on your server, and check they came from us.
---

# Webhooks

With a webhook endpoint set (**Settings → Payment settings**), we `POST` a JSON event to it when a
payment or refund changes. This is the reliable way to know a payment succeeded: it arrives even if
the customer never comes back to your site.

The format, the signature check and example code are in the developer guide:
[Webhooks](/developers/webhooks).

## In short

- **Check the signature** on every request with your signing key, and refuse anything that doesn't
  match.
- **Reply `2xx` quickly.** Anything else is retried, so the same event can arrive more than once:
  process each one once.
- **See every delivery** on the dashboard's **Webhooks** page, and send one again from there.

| Event | When |
| --- | --- |
| `payment_succeeded` | A payment succeeded: ship the order. |
| `payment_failed` | A payment failed. |
| `payment_processing` | A payment is confirmed and its result is on its way. |
| `refund_succeeded` | A refund was made. |
| `refund_failed` | A refund failed. |
