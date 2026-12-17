---
id: wallet
title: Your wallet
description: Your balance, what's available to spend, and the currencies Obsidian Pay uses.
---

# Your wallet

Your wallet holds your money in **Belize dollars (BZD)**.

## Balance and available balance

You'll see two figures:

| | What it is |
| --- | --- |
| **Balance** | Everything that's yours, including money still on hold. |
| **Available** | What you can spend or send right now. |

They differ when money is **on hold**:

- a [top-up](./deposits-and-withdrawals.md) is held for 24 hours before you can spend it;
- a [protected transfer](./sending-money.md#protected-transfers) you received is held until its
  protection window ends;
- a payment you've started but that hasn't finished yet is set aside, so you can't spend it twice.

## Currencies

Obsidian Pay works in Belize dollars. Behind the scenes, every dollar in a wallet is a unit of
**JDX**, our ledger currency, worth exactly 1 BZD and backed one-for-one by money held in the bank.
You may see "JDX" in transaction details; read it as BZD.

Some businesses price in US dollars. Belize's fixed rate applies: **1 USD = 2 BZD**, so a
US$10 purchase takes BZ$20 from your wallet.

## Transaction history

Every payment in or out appears in **Transactions**, newest first, with its state:

| State | Meaning |
| --- | --- |
| In progress | Still going through. The money is set aside. |
| On hold | Done, but held for a protection or top-up window. |
| Completed | Done and final. |
| Failed | Didn't happen. Nothing left your wallet. |

Each transaction shows how it was made: in the app, with a card tap, or in an online checkout.
