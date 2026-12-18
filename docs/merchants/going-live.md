---
id: going-live
title: Go-live checklist
description: What to test, and check, before taking real payments.
---

# Go-live checklist

Build and test against the [sandbox](/developers/sandbox) first: same API, test data, and test codes
that make payments succeed, fail or time out. Then switch to your live keys and run this list again
with a real card and small amounts.

| Try | Expect |
| --- | --- |
| Pay with an emailed code | `succeeded`, a webhook, your order shipped once |
| Pay with an authenticator code | The same |
| A wrong code | `failed`, `card_not_verified`, a message asking to try again |
| Leave the checkout page open for 15 minutes | `failed`, `expired` |
| Pay, then close the tab before it returns | `succeeded`, from the webhook alone |
| Send yourself a webhook with a changed body | Refused by your signature check |
| Edit `status=succeeded` into a failed payment's return URL | Your site still treats it as failed |
| The same webhook twice (resend it from the **Webhooks** page) | Processed once |
| Refund part of a payment, then the rest | Two `succeeded` refunds; a third is refused |
| Refund more than your balance holds | `failed`, `insufficient_balance`, nothing moved |

Then check:

- the API key is only on your server, and the publishable key is the only key in your pages;
- the amount always comes from your server's order;
- orders ship on a confirmed `succeeded` (webhook or `GET /payments/{id}`), never on the return URL
  alone;
- your webhook endpoint is HTTPS and checks signatures;
- your Obsidian Pay balance can cover the refunds you expect.

## Getting help

Send Obsidian Pay the `payment_id` (and the time) of any payment you have a question about. Never send
card numbers, codes or API keys.
