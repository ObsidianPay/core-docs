---
id: index
title: Accept payments
sidebar_label: Overview
slug: /merchants
description: Take Obsidian Pay payments on your website, with payment links, and with card terminals.
---

# Accept payments

Obsidian Pay lets your business take payments from Obsidian Pay card holders:

| Where | How | Read |
| --- | --- | --- |
| Your website | Add **Pay with Obsidian** to your checkout with our web SDK | [Online payments](./online-payments.md) |
| Anywhere you can send a link | Create a payment link in the dashboard, no code | [Payment links](./payment-links.md) |
| Your shop | Customers tap their card on an Obsidian Pay terminal | [Card terminals](./card-terminals.md) |

The money lands in your business's Obsidian Pay account, and you
[withdraw it to your bank](./getting-paid.md) from the Obsidian Pay app.

```mermaid
flowchart LR
  C[Customer] -->|Pay with Obsidian| P[checkout.obsidianpay.bz]
  P -->|card number, name, one-time code| O[Obsidian Pay]
  O -->|money| B[Your Obsidian Pay account]
  O -->|signed webhook| S[Your server]
  B -->|withdraw| K[Your bank]
```

Your customers type their card details on **our** checkout page, never yours: you never handle or
store card numbers.

## Where to start

1. [Get set up](./getting-started.md): your merchant account, dashboard and keys.
2. Choose how you'll take payments (the table above).
3. Set up [webhooks](./webhooks.md) so your server hears how each payment ended.
4. Work through the [go-live checklist](./going-live.md).
