// Builds the public OpenAPI specs the API reference is generated from (openapi/*.json).
//
//   node scripts/build-openapi.mjs core <ObsidianCore swagger.json>
//   node scripts/build-openapi.mjs gateway <orion api-reference/openapi_spec.json>
//
// The core input is ObsidianCore's own Swagger document (`swagger tofile` against the built
// ObsidianCore.Api.dll, see README). The gateway input is the payment gateway's OpenAPI spec.
// Only what outside developers may call is kept: endpoints for Obsidian Pay's internal services
// and staff are dropped, and so is every schema nothing kept refers to.
import { readFileSync, writeFileSync } from 'node:fs';

const [, , which, input] = process.argv;
if (!which || !input) {
  console.error('usage: node scripts/build-openapi.mjs core|gateway <input.json>');
  process.exit(1);
}
const spec = JSON.parse(readFileSync(input, 'utf8'));

// ---- ObsidianCore -------------------------------------------------------------------------

// "METHOD path" -> [tag, operationId, summary, description]. Anything not listed is internal
// (Obsidian Pay's own services and staff) and dropped. Wording here is what the public reads, so
// it is written for them rather than taken from the code's comments.
const CORE = {
  'POST /api/v1/Users/register': ['Accounts', 'register', 'Create an account', 'New accounts start with identity verification pending.'],
  'POST /api/v1/Users/login': ['Accounts', 'login', 'Sign in', 'Returns an access token and a refresh token.'],
  'POST /api/v1/Users/refresh-token': ['Accounts', 'refresh-token', 'Refresh an access token', 'Exchange a refresh token for a new access token.'],
  'GET /api/v1/Users/{id}': ['Accounts', 'get-user', 'Get an account', 'Your own account; another account is not found.'],
  'GET /api/v1/Users/{id}/balance': ['Accounts', 'get-balance', 'Get a balance', 'The total and the spendable balance. Money held in escrow counts toward the total only.'],
  'GET /api/v1/Users/{id}/scopes': ['Accounts', 'get-scopes', 'Get what an account may do', 'The permissions the signed-in account has.'],
  'GET /api/v1/Users/me/deletion': ['Accounts', 'get-deletion-eligibility', 'Check whether the account can be deleted', 'Lists everything to settle first (money in the wallet, payments in progress, open disputes, two-step verification) when it can\'t.'],
  'DELETE /api/v1/Users/me': ['Accounts', 'delete-account', 'Delete the account', 'Permanent, and confirmed with your password. Refused (409) until the deletion check passes.'],
  'GET /api/v1/Security/totp': ['Security', 'get-totp', 'Get two-step verification status', 'Whether an authenticator is set up.'],
  'POST /api/v1/Security/totp/enrol': ['Security', 'enrol-totp', 'Start setting up an authenticator', 'Returns the otpauth URL and a QR code. Nothing is switched on until you confirm with a code.'],
  'POST /api/v1/Security/totp/enrol/confirm': ['Security', 'confirm-totp', 'Confirm the authenticator', 'Switches two-step verification on, with a code from the new authenticator.'],
  'POST /api/v1/Security/totp/verify': ['Security', 'verify-totp', 'Get a step-up grant', 'Exchange a current code for a short-lived grant to send as `X-Step-Up` on a sensitive request.'],
  'DELETE /api/v1/Security/totp': ['Security', 'remove-totp', 'Turn two-step verification off', 'Needs a current code.'],
  'POST /api/v1/Transaction/deposit': ['Transactions', 'deposit', 'Start a deposit', 'Returns a reference to give with your bank transfer. The money lands once the bank confirms it.'],
  'POST /api/v1/Transaction/p2p': ['Transactions', 'transfer', 'Send money', 'To another Obsidian Pay account. Instant and free by default; with escrow, held for a dispute window for a fee.'],
  'POST /api/v1/Transaction/purchase': ['Transactions', 'purchase', 'Pay a merchant', 'From the wallet balance. Instant by default; with escrow, buyer protection for a fee.'],
  'POST /api/v1/Transaction/withdraw': ['Transactions', 'withdraw', 'Withdraw to a bank account', 'Moves money from the wallet to your linked bank account.'],
  'GET /api/v1/Transaction/{referenceId}': ['Transactions', 'get-transaction', 'Get a transaction', 'One transaction you sent or received.'],
  'GET /api/v1/Transaction/account/{accountId}': ['Transactions', 'list-transactions', 'List transactions', "An account's transactions, newest first, a page at a time."],
  'GET /api/v1/Transaction/gas-tiers': ['Transactions', 'get-fee-tiers', 'Get escrow fee tiers', 'The fee and hold window of each escrow tier, for transfers and purchases with escrow.'],
  'GET /api/v1/cards': ['Cards', 'list-cards', 'List your cards', null],
  'GET /api/v1/cards/{cardId}/transactions': ['Cards', 'list-card-transactions', "List a card's transactions", "The card's own payments, taps and online, newest first, with their refunds and dispute reversals. Paged like an account's history."],
  'GET /api/v1/cards/{cardId}': ['Cards', 'get-card', 'Get a card', 'Your own card, with its full number. Another card is not found.'],
  'POST /api/v1/cards/{cardId}/activate': ['Cards', 'activate-card', 'Activate a card', 'Re-enter the printed number. Five wrong numbers lock activation of that card for 15 minutes.'],
  'POST /api/v1/cards/{cardId}/freeze': ['Cards', 'freeze-card', 'Freeze a card', 'Stops all payments with the card at once. Safe to repeat.'],
  'POST /api/v1/cards/{cardId}/unfreeze': ['Cards', 'unfreeze-card', 'Unfreeze a card', 'Needs a step-up grant.'],
  'PUT /api/v1/cards/{cardId}/limits': ['Cards', 'set-card-limits', 'Set spending limits', 'Lowering or adding a limit needs nothing extra; raising or removing one needs a step-up grant.'],
  'PUT /api/v1/cards/{cardId}/online': ['Cards', 'set-online-payments', 'Set online payments', 'On or off, and which ways of confirming (an emailed code, an authenticator) are allowed. Turning on or allowing more needs a step-up grant.'],
  'PUT /api/v1/cards/{cardId}/online/limits': ['Cards', 'set-online-limits', 'Set online limits', 'The per-payment online limit, and the lower limit for payments confirmed by an emailed code. Raising either needs a step-up grant.'],
  'POST /api/v1/cards/{cardId}/online/unfreeze': ['Cards', 'unfreeze-online', 'Turn online payments back on after a stop', 'Clears an online stop (wrong codes, a "this wasn\'t me" report). Needs a step-up grant.'],
  'POST /api/v1/Transaction/{referenceId}/dispute': ['Disputes', 'open-dispute', 'Open a dispute', "On a protected (escrowed) payment you sent or received, during its protection window. The money stays held, and a case opens with a message thread."],
  'GET /api/v1/Dispute': ['Disputes', 'list-disputes', 'List your disputes', 'Cases you are part of.'],
  'GET /api/v1/Dispute/{caseId}': ['Disputes', 'get-dispute', 'Get a dispute', 'With the first page of its messages.'],
  'GET /api/v1/Dispute/{caseId}/messages': ['Disputes', 'list-dispute-messages', 'List dispute messages', 'Oldest first, a page at a time.'],
  'POST /api/v1/Dispute/{caseId}/messages': ['Disputes', 'post-dispute-message', 'Post a dispute message', 'While the case is open.'],
  'GET /api/v1/merchant-terminals': ['Merchant terminals', 'list-terminals', 'List terminals', 'Terminals of a merchant you own.'],
  'POST /api/v1/merchant-terminals': ['Merchant terminals', 'register-terminal', 'Register a terminal', null],
  'GET /api/v1/merchant-terminals/{terminalId}': ['Merchant terminals', 'get-terminal', 'Get a terminal', null],
  'POST /api/v1/merchant-terminals/{terminalId}/disable': ['Merchant terminals', 'disable-terminal', 'Disable a terminal', 'It can no longer take payments.'],
  'GET /api/v1/merchant-terminals/me': ['Card taps', 'get-this-terminal', 'Identify this terminal', 'The terminal the calling credential belongs to, its status and its merchant, so it can refuse to start when disabled.'],
  'POST /api/v1/cards/tap/challenge': ['Card taps', 'tap-challenge', 'Get a tap challenge', 'Fetched before the card is presented: bound to this terminal and the amount, valid for two minutes.'],
  'POST /api/v1/cards/tap': ['Card taps', 'tap', 'Take a card payment', "With the card's answer to the challenge. Returns the payment's final state."],
  'GET /api/v1/status': ['Platform status', 'get-status', 'Get platform status', 'What the platform allows now (up, read-only or closed for maintenance), the message to show, and the schedule. No sign-in needed.'],
};

const CORE_TAGS = [
  ['Accounts', 'Register, sign in, refresh tokens, read an account and its balance, delete it.'],
  ['Security', 'Two-step verification (TOTP): enrol, verify, and the step-up that sensitive actions ask for.'],
  ['Transactions', 'Deposits, transfers, in-app purchases and withdrawals, and reading the ledger.'],
  ['Cards', "A card holder's Obsidian Pay cards: issue, activate, freeze, limits and online payments."],
  ['Disputes', 'Disputes on escrowed payments: cases, messages and releasing funds.'],
  ['Merchant terminals', "A merchant's card terminals: register, list and disable them."],
  ['Card taps', 'For terminal software: identify the terminal and take a card-present payment.'],
  ['Platform status', 'What the platform allows right now, and any maintenance window. No sign-in needed.'],
];

// ---- the payment gateway -------------------------------------------------------------------

// What a merchant's API key may call (orion crates/router/src/services/api.rs,
// is_merchant_key_flow), by path prefix and method.
const GATEWAY = [
  [/^\/payments$/, ['post'], 'Payments'],
  [/^\/payments\/list$/, ['get', 'post'], 'Payments'],
  [/^\/payments\/\{payment_id\}$/, ['get', 'post'], 'Payments'],
  [/^\/payments\/\{payment_id\}\/(confirm|cancel)$/, ['post'], 'Payments'],
  [/^\/payments\/session_tokens$/, ['post'], 'Payments'],
  [/^\/refunds$/, ['post'], 'Refunds'],
  [/^\/refunds\/list$/, ['post'], 'Refunds'],
  [/^\/refunds\/\{refund_id\}$/, ['get'], 'Refunds'],
  [/^\/customers$/, ['post'], 'Customers'],
  [/^\/customers\/list$/, ['get'], 'Customers'],
  [/^\/customers\/\{customer_id\}$/, ['get', 'post', 'delete'], 'Customers'],
  [/^\/account\/payment_methods$/, ['get'], 'Payment methods'],
  [/^\/events\//, ['get', 'post'], 'Webhook events'],
];

const GATEWAY_TAGS = [
  ['Payments', 'Create a payment, let the customer pay with the SDK, and read how it ended.'],
  ['Refunds', "Give back all or part of a payment, or of a card tap or in-app purchase, from your Obsidian Pay balance."],
  ['Customers', 'Customers you attach to payments.'],
  ['Payment methods', 'The payment methods a payment can use.'],
  ['Webhook events', 'The webhooks sent to your server: their delivery attempts, and sending one again.'],
];

// Refunds by ledger reference are Obsidian Pay's own (core::obsidian_refunds): not in the
// upstream-generated spec, so described here.
const REFERENCE_REFUNDS = {
  '/refunds/reference': {
    post: {
      tags: ['Refunds'],
      summary: 'Refund a card tap or in-app purchase',
      description:
        "Card taps and purchases in the Obsidian Pay app didn't go through the gateway, so they have no `payment_id`. Refund them by the purchase's reference from your Obsidian Pay account. The money comes from your Obsidian Pay balance. These refunds don't appear in the refund list and send no webhooks.",
      operationId: 'refund_by_reference',
      security: [{ api_key: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['reference_id', 'amount', 'currency'],
              additionalProperties: false,
              properties: {
                reference_id: { type: 'string', description: "The purchase's ledger reference.", example: '3f0c6c6e-5a0b-4c0e-9d8f-2a1b0c9d8e7f' },
                amount: { type: 'integer', minimum: 1, description: 'Minor units of `currency`.', example: 500 },
                currency: { type: 'string', enum: ['BZD', 'USD'], example: 'BZD' },
                reason: { type: 'string', maxLength: 255, description: 'Shown to the customer with their refund.' },
                refund_id: { type: 'string', maxLength: 64, description: 'Your own id: asking again with it never refunds twice. Generated if left out.' },
                profile_id: { type: 'string', description: "The business profile whose Obsidian connector to use; your default otherwise." },
              },
            },
          },
        },
      },
      responses: {
        200: { description: 'The refund', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReferenceRefundResponse' } } } },
        400: { description: 'A field is missing or invalid' },
      },
    },
  },
  '/refunds/reference/{refund_id}': {
    get: {
      tags: ['Refunds'],
      summary: 'Read a refund made by reference',
      operationId: 'retrieve_refund_by_reference',
      security: [{ api_key: [] }],
      parameters: [{ name: 'refund_id', in: 'path', required: true, schema: { type: 'string' } }],
      responses: {
        200: { description: 'The refund', content: { 'application/json': { schema: { $ref: '#/components/schemas/ReferenceRefundResponse' } } } },
      },
    },
  },
};

const REFERENCE_REFUND_RESPONSE = {
  type: 'object',
  required: ['refund_id', 'status'],
  properties: {
    refund_id: { type: 'string' },
    status: { type: 'string', enum: ['succeeded', 'failed', 'pending'] },
    error_code: {
      type: 'string',
      nullable: true,
      description:
        'When failed: insufficient_balance, exceeds_remaining, purchase_not_found, purchase_not_settled, purchase_reversed or refund_failed.',
    },
    error_message: { type: 'string', nullable: true },
  },
};

// ---- shared ---------------------------------------------------------------------------------

// ASP.NET lists text/plain and text/json beside application/json; the API speaks JSON.
function jsonOnly(op) {
  const only = (content) =>
    content?.['application/json'] ? { 'application/json': content['application/json'] } : content;
  if (op.requestBody?.content) op.requestBody = { ...op.requestBody, content: only(op.requestBody.content) };
  for (const [code, res] of Object.entries(op.responses ?? {})) {
    if (res.content) op.responses[code] = { ...res, content: only(res.content) };
  }
  return op;
}

function refs(node, found = new Set()) {
  if (Array.isArray(node)) node.forEach((n) => refs(n, found));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === '$ref' && typeof v === 'string') found.add(v.split('/').pop());
      else refs(v, found);
    }
  }
  return found;
}

function pruneSchemas(out) {
  const all = out.components?.schemas ?? {};
  const keep = new Set();
  let frontier = refs({ paths: out.paths, security: out.components?.securitySchemes });
  while (frontier.size) {
    const next = new Set();
    for (const name of frontier) {
      if (keep.has(name) || !all[name]) continue;
      keep.add(name);
      for (const r of refs(all[name])) next.add(r);
    }
    frontier = next;
  }
  out.components.schemas = Object.fromEntries(Object.entries(all).filter(([k]) => keep.has(k)));
}

let out;
if (which === 'core') {
  const paths = {};
  for (const [path, ops] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(ops)) {
      const entry = CORE[`${method.toUpperCase()} ${path}`];
      if (!entry) continue;
      const [tag, operationId, summary, description] = entry;
      (paths[path] ??= {})[method] = jsonOnly({
        ...op,
        tags: [tag],
        operationId,
        summary,
        ...(description ? { description } : {}),
      });
    }
  }
  const missing = Object.keys(CORE).filter((k) => {
    const [m, p] = k.split(' ');
    return !paths[p]?.[m.toLowerCase()];
  });
  if (missing.length) {
    console.error('not in the input (renamed or removed?):\n  ' + missing.join('\n  '));
    process.exit(1);
  }
  out = {
    openapi: spec.openapi,
    info: {
      title: 'Obsidian Pay API',
      version: 'v1',
      description:
        'Accounts, transactions, cards, disputes and terminals. Every route is under `https://obsidianpay.bz/api/v1`. Sign in with `POST /Users/login` and send the access token as `Authorization: Bearer <token>`.',
    },
    // The sandbox first, so the request tester sends to test data unless you pick production.
    servers: [
      { url: 'https://sandbox.obsidianpay.bz', description: 'Sandbox (test data)' },
      { url: 'https://obsidianpay.bz', description: 'Production' },
    ],
    tags: CORE_TAGS.map(([name, description]) => ({ name, description })),
    paths,
    components: { ...spec.components },
  };
} else if (which === 'gateway') {
  const paths = {};
  for (const [path, ops] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(ops)) {
      const rule = GATEWAY.find(([re, methods]) => re.test(path) && methods.includes(method));
      if (!rule) continue;
      (paths[path] ??= {})[method] = { ...op, tags: [rule[2]] };
    }
  }
  Object.assign(paths, REFERENCE_REFUNDS);
  // Only the merchant's two keys: the admin and ephemeral keys aren't a merchant's to use.
  const MERCHANT_KEYS = ['api_key', 'publishable_key'];
  for (const ops of Object.values(paths)) {
    for (const op of Object.values(ops)) {
      const kept = (op.security ?? []).filter((s) => Object.keys(s).every((k) => MERCHANT_KEYS.includes(k)));
      op.security = kept.length ? kept : [{ api_key: [] }];
    }
  }
  spec.components.securitySchemes = Object.fromEntries(
    Object.entries(spec.components.securitySchemes ?? {}).filter(([k]) => MERCHANT_KEYS.includes(k)),
  );
  out = {
    openapi: spec.openapi,
    info: {
      title: 'Obsidian Pay payments API',
      version: 'v1',
      description:
        'For merchants: take payments on your site, refund them, and follow them with webhooks. Authenticate with your secret API key in the `api-key` header (server only), or the publishable key from the browser SDK.',
    },
    servers: [
      { url: 'https://sandbox.obsidianpay.bz', description: 'Sandbox (test data)' },
      { url: 'https://orion.obsidianpay.bz', description: 'Production' },
    ],
    tags: GATEWAY_TAGS.map(([name, description]) => ({ name, description })),
    paths,
    components: {
      ...spec.components,
      schemas: { ...spec.components.schemas, ReferenceRefundResponse: REFERENCE_REFUND_RESPONSE },
    },
  };
} else {
  console.error(`unknown spec ${which}`);
  process.exit(1);
}

pruneSchemas(out);
const file = `openapi/${which}.json`;
writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
const count = Object.values(out.paths).reduce((n, ops) => n + Object.keys(ops).length, 0);
console.log(`${file}: ${count} operations, ${Object.keys(out.components.schemas).length} schemas`);
