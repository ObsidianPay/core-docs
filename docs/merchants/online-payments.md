---
id: online-payments
title: Online payments
description: Add Pay with Obsidian to your website's checkout with the web SDK.
---

# Online payments

Three steps: your server creates the payment, your page shows the payment form, and the customer
comes back to you.

| Address | What it is |
| --- | --- |
| `https://orion.obsidianpay.bz` | The payments API |
| `https://websdk.obsidianpay.bz/HyperLoader.js` | The web SDK |
| `https://checkout.obsidianpay.bz` | Where the customer enters their card (we send them there) |

A complete working example is [ObsidianPay/demoshop](https://github.com/ObsidianPay/demoshop): a
small store that does everything on this page.

## 1. Create the payment (server)

```bash
curl -X POST https://orion.obsidianpay.bz/payments \
  -H 'api-key: <your API key>' \
  -H 'Content-Type: application/json' \
  -d '{
    "amount": 1500,
    "currency": "BZD",
    "confirm": false,
    "capture_method": "automatic",
    "return_url": "https://shop.example.bz/checkout/return?order=1042",
    "customer": { "id": "cus_1042", "email": "ada@example.bz" },
    "description": "Order 1042",
    "metadata": { "order_id": "1042" }
  }'
```

- `amount` is in **minor units**: `1500` is 15.00. Only `BZD` and `USD` are accepted.
- Keep `confirm: false`: the customer confirms in the payment form.
- Leave `capture_method` as `automatic`: the money moves when the customer confirms.
- Work out the amount on your server from your own order, never from the browser.

The response has a `payment_id` (save it with your order) and a `client_secret` (send it to the
browser for this payment only). [Full reference](/api/gateway/create-a-payment).

## 2. Show the payment form (browser)

```html
<div id="payment"></div>
<button id="pay">Pay</button>
<script src="https://websdk.obsidianpay.bz/HyperLoader.js"></script>
<script>
  const hyper = Hyper('pk_…', { customBackendUrl: 'https://orion.obsidianpay.bz' });
  const elements = hyper.elements({ clientSecret }); // from your server, step 1
  elements.create('payment').mount('#payment');

  document.getElementById('pay').onclick = () =>
    hyper.confirmPayment({
      elements,
      confirmParams: { return_url: 'https://shop.example.bz/checkout/return?order=1042' },
    });
</script>
```

The form offers **Pay with Obsidian**. Confirming sends the customer to `checkout.obsidianpay.bz`,
so your page is left behind: don't keep anything there that only exists in memory.

- Your page must be on **HTTPS** (`localhost` is fine while developing).
- Only the publishable key and the `client_secret` belong in the browser.

## 3. The customer comes back

When the customer finishes (or gives up), they're sent to your `return_url` with `payment_id` and
`status` added, plus a `signature` when you have a signing key. **Don't trust those parameters
alone:** a customer can edit a URL. Before you ship an order, either:

- fetch the payment from your server, `GET /payments/{payment_id}` with your API key, and check
  `status`, `amount` and `currency`; or
- wait for the [webhook](./webhooks.md).

A customer may close the tab and never come back. The payment still finishes and the webhook still
arrives, so never rely on the return to ship orders.

## How a payment ends

| `status` | Meaning | What to do |
| --- | --- | --- |
| `requires_payment_method` | Created, not confirmed yet | Wait |
| `requires_customer_action` | The customer is on our checkout page | Wait. They have 15 minutes |
| `processing` | Confirmed, the result is on its way | Wait for the webhook |
| `succeeded` | Paid. `reference_id` is Obsidian Pay's ledger reference | Ship the order |
| `failed` | Not paid. See `error_code` | Let the customer try again with a new payment |

| `error_code` | Meaning | Tell the customer |
| --- | --- | --- |
| `card_not_verified` | The card couldn't be confirmed: a wrong number, name or code, online payments off, or no code entered | "The payment couldn't be completed. Check your card details and try again." |
| `declined` | Confirmed, but refused (not enough money, or over a limit) | "Your card was declined." |
| `expired` | Not finished within 15 minutes | "The payment timed out. Please try again." |
| `obsidian_gateway_configuration` | Your account's connection to Obsidian Pay isn't working | Contact Obsidian Pay: your customers can't pay until it's fixed |
| `obsidian_unavailable` | Obsidian Pay was briefly unavailable | "Please try again in a few minutes." |

We deliberately don't say *which* card detail was wrong, to you or to the customer: that would help
someone guessing card numbers.

## Things to know

- **No saved cards, mandates or recurring charges.** Every payment is confirmed by the customer with
  a fresh one-time code.
- **One attempt per code.** A wrong code fails the payment (`card_not_verified`). Create a new
  payment for every attempt rather than reusing a failed one.
- **Customers set their own limits.** Card holders can turn online payments off, cap them, and cap
  payments confirmed by an emailed code (BZ$125 by default). Payments over a limit are `declined`.
- **Automatic pause.** A sudden burst of failed payments from many different cards pauses your online
  payments to protect card holders, and new payments fail. Contact Obsidian Pay to have it lifted.
- **USD.** Card holders' balances are in BZD. A USD payment costs the customer twice the amount in
  BZD (the fixed 2 BZD = 1 USD rate).
