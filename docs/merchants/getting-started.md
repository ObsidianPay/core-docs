---
id: getting-started
title: Get set up
description: Your merchant account, the dashboard, API keys and payment settings.
---

# Get set up

## 1. Your merchant account

Obsidian Pay sets up your merchant account and invites your business's owner by email. The owner
needs a verified [Obsidian Pay account](/guides/getting-started): the money you take lands in your
business's Obsidian Pay account.

## 2. Sign in to the dashboard

Sign in at [merchants.obsidianpay.bz](https://merchants.obsidianpay.bz) with that Obsidian Pay
account. The dashboard is where you see payments, refund them, create payment links, and manage keys,
webhooks and your team.

## 3. API keys

On the **API keys** page:

- an **API key** is **secret**: for your server only, never in a browser or an app. It's shown once,
  when you create it;
- the **publishable key** (`pk_…`) is safe in a browser: the web SDK uses it.

To rotate a key without downtime, create a second API key, switch your server to it, then revoke the
old one.

## 4. Payment settings

Under **Settings → Payment settings**:

- **Return URL**: where customers go back to after paying, for payments that don't set their own;
- **Webhook endpoint**: where we tell your server how payments ended, optionally with a username and
  password (see [Webhooks](./webhooks.md));
- **Signing key**: press **Generate new key**, copy it, then **Save key**. It signs webhooks and the
  result sent to your return URL. It's shown once, so keep it on your server. Saving a new one
  replaces the old one at once, so update your server at the same time.

## 5. Your team

Invite colleagues under **Team** and choose their roles. See [Your team](./team.md).

Some settings aren't yours to change: the payment connector, routing, retries and 3-D Secure.
Contact Obsidian Pay if you need any of those changed.
