---
id: card-terminals
title: Card terminals
description: Take card-present payments in your shop with Obsidian Pay terminals.
---

# Card terminals

An Obsidian Pay terminal takes payments from customers who **tap** their Obsidian Pay card.

- The card's chip proves it's genuine for each tap, so a copied card number can't pay.
- The payment comes straight from the customer's wallet into your business's Obsidian Pay account,
  and the terminal shows the result.
- Taps are final for the customer. To give money back, [refund it](./refunds.md#card-taps-and-in-app-purchases).

## Setting up a terminal

Your terminals are registered to your merchant account. Ask Obsidian Pay to set one up: we register
it and connect it to your account. You can list your terminals and **disable** one (for example if
it's lost) yourself, through the [API](/developers/merchant-terminals). A disabled terminal can't
take payments.

Building your own terminal software? See [Merchant terminals](/developers/merchant-terminals) for
the tap API.
