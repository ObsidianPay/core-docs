import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';
import coreApi from './docs/api/core/sidebar';
import gatewayApi from './docs/api/gateway/sidebar';

// Four audiences, one sidebar each: people using Obsidian Pay, merchants taking payments,
// developers building on the API, and the generated API reference (with the request tester).
const sidebars: SidebarsConfig = {
  guides: [
    'guides/index',
    'guides/getting-started',
    'guides/wallet',
    'guides/sending-money',
    'guides/deposits-and-withdrawals',
    {
      type: 'category',
      label: 'Cards',
      collapsed: false,
      items: ['guides/cards', 'guides/paying-online', 'guides/paying-in-stores'],
    },
    'guides/security',
    'guides/disputes',
    'guides/closing-your-account',
    'guides/maintenance',
  ],

  merchants: [
    'merchants/index',
    'merchants/getting-started',
    {
      type: 'category',
      label: 'Taking payments',
      collapsed: false,
      items: ['merchants/online-payments', 'merchants/payment-links', 'merchants/card-terminals'],
    },
    'merchants/refunds',
    'merchants/webhooks',
    'merchants/getting-paid',
    'merchants/team',
    'merchants/going-live',
  ],

  developers: [
    'developers/intro',
    {
      type: 'category',
      label: 'Getting started',
      collapsed: false,
      items: ['developers/sandbox', 'developers/authentication', 'developers/conventions', 'developers/step-up'],
    },
    {
      type: 'category',
      label: 'Obsidian Pay API',
      collapsed: false,
      items: [
        'developers/users',
        'developers/security',
        {
          type: 'category',
          label: 'Transactions',
          items: [
            'developers/transactions/overview',
            'developers/transactions/deposits',
            'developers/transactions/transfers',
            'developers/transactions/purchases',
            'developers/transactions/withdrawals',
            'developers/transactions/reading',
          ],
        },
        'developers/cards',
        'developers/disputes',
        'developers/merchant-terminals',
        'developers/health',
      ],
    },
    {
      type: 'category',
      label: 'Payments API',
      collapsed: false,
      items: ['developers/payments-api', 'developers/webhooks'],
    },
    {
      type: 'category',
      label: 'Reference',
      items: ['developers/reference/errors', 'developers/reference/enums', 'developers/reference/changelog'],
    },
  ],

  api: [
    {
      type: 'category',
      label: 'Obsidian Pay API',
      link: { type: 'doc', id: 'api/core/obsidian-pay-api' },
      collapsed: false,
      items: coreApi.slice(1),
    },
    {
      type: 'category',
      label: 'Payments API',
      link: { type: 'doc', id: 'api/gateway/obsidian-pay-payments-api' },
      collapsed: false,
      items: gatewayApi.slice(1),
    },
  ],
};

export default sidebars;
