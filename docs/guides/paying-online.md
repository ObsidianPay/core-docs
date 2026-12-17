---
id: paying-online
title: Paying online
description: Pay on a website with your Obsidian Pay card, confirmed with a one-time code.
---

# Paying online

You can pay any business that accepts Obsidian Pay on its website, with your card.

## Turn on online payments

Online payments are **off** until you turn them on, card by card, under **Cards → Online**. Turning
them on asks for a code from your authenticator app, so you need
[two-step verification](./security.md) set up first.

You also choose how you'll confirm online payments. Allow either or both:

- **A code by email:** we email you a code for each payment.
- **A code from your authenticator app.**

## Paying

1. At the business's checkout, choose **Pay with Obsidian**.
2. You're taken to our secure checkout page at `checkout.obsidianpay.bz`. The business never sees
   your card number.
3. Enter your **card number** and the **name on the card**.
4. Choose **email me a code** or **use my authenticator**, then enter the code.
5. You're sent back to the business's site.

The email names the business and the amount. **Only enter the code if you're making that payment.**
An emailed code works once, for that payment only, and expires after 10 minutes. You have 15 minutes
to finish a payment.

:::warning One try per payment

A wrong code ends that payment straight away; start again from the business's checkout. **Three
wrong codes in a row stop online payments on your card** until you turn them back on.

:::

## "This wasn't me"

Every code email has a **"this wasn't me"** link. If you didn't start that payment, use it: the
payment fails and online payments on your card stop at once, so whoever has your card number can't
keep trying. Then turn them back on when you're ready (below).

We never show your email address on the checkout page, and we never tell a business which detail was
wrong.

## Online limits

Online payments have two limits of their own, on top of your card's
[spending limits](./cards.md#spending-limits):

| Limit | Default |
| --- | --- |
| Per online payment | Your card's per-payment limit |
| Per payment confirmed by an **emailed** code | BZ$125 |

The emailed-code limit is lower because an email is easier to get into than an authenticator. You can
change both. Raising either asks for an authenticator code; lowering never does.

## When online payments stop by themselves

Online payments on a card stop if:

- three codes in a row are wrong,
- someone reports a payment with "this wasn't me",
- someone keeps trying your card number with the wrong name.

Your card still works in shops. To turn online payments back on, open the card in the app. It asks
for a code from your authenticator.
