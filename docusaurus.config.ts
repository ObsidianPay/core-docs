import type * as Preset from '@docusaurus/preset-classic';
import type { Config } from '@docusaurus/types';
import type * as OpenApiPlugin from 'docusaurus-plugin-openapi-docs';
import { themes as prismThemes } from 'prism-react-renderer';

// Old addresses (before the site covered the whole platform) -> where those pages live now.
const MOVED_DEVELOPER_PAGES = [
  'authentication',
  'conventions',
  'step-up',
  'users',
  'security',
  'health',
  'cards',
  'disputes',
  'merchant-terminals',
  'transactions/overview',
  'transactions/deposits',
  'transactions/transfers',
  'transactions/purchases',
  'transactions/withdrawals',
  'transactions/reading',
  'reference/errors',
  'reference/enums',
  'reference/changelog',
];

const config: Config = {
  title: 'Obsidian Pay Docs',
  tagline: 'Pay, get paid and build on Obsidian Pay',
  favicon: 'img/favicon.svg',

  url: 'https://docs.obsidianpay.bz',
  baseUrl: '/core-docs/',
  organizationName: 'ObsidianPay',
  projectName: 'core-docs',
  deploymentBranch: 'gh-pages',
  trailingSlash: true,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/ObsidianPay/core-docs/tree/main/',
          showLastUpdateTime: true,
          // The generated API reference pages render with the OpenAPI theme's item.
          docItemComponent: '@theme/ApiItem',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    [
      'docusaurus-plugin-openapi-docs',
      {
        id: 'openapi',
        docsPluginId: 'classic',
        config: {
          core: {
            specPath: 'openapi/core.json',
            outputDir: 'docs/api/core',
            sidebarOptions: { groupPathsBy: 'tag', categoryLinkSource: 'tag' },
            showSchemas: false,
          },
          gateway: {
            specPath: 'openapi/gateway.json',
            outputDir: 'docs/api/gateway',
            sidebarOptions: { groupPathsBy: 'tag', categoryLinkSource: 'tag' },
            showSchemas: false,
          },
        } satisfies OpenApiPlugin.Options['config'],
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: MOVED_DEVELOPER_PAGES.map((page) => ({ from: `/${page}`, to: `/developers/${page}` })),
      },
    ],
  ],

  themes: [
    'docusaurus-theme-openapi-docs',
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: '/',
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig: {
    image: 'img/logo.svg',
    metadata: [{ name: 'keywords', content: 'Obsidian Pay, Belize, payments, API, cards, checkout' }],
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: { hideable: true, autoCollapseCategories: true },
    },
    navbar: {
      title: 'Obsidian Pay',
      logo: {
        alt: 'Obsidian Pay',
        src: 'img/logo.svg',
      },
      hideOnScroll: false,
      items: [
        { type: 'docSidebar', sidebarId: 'guides', position: 'left', label: 'Use Obsidian Pay' },
        { type: 'docSidebar', sidebarId: 'merchants', position: 'left', label: 'Accept payments' },
        { type: 'docSidebar', sidebarId: 'developers', position: 'left', label: 'Developers' },
        { type: 'docSidebar', sidebarId: 'api', position: 'left', label: 'API reference' },
        { to: '/developers/reference/changelog', label: 'Changelog', position: 'right' },
        { href: 'https://obsidianpay.bz', label: 'obsidianpay.bz', position: 'right' },
        {
          href: 'https://github.com/ObsidianPay/core-docs',
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Use Obsidian Pay',
          items: [
            { label: 'Get started', to: '/guides/getting-started' },
            { label: 'Cards', to: '/guides/cards' },
            { label: 'Paying online', to: '/guides/paying-online' },
            { label: 'Keeping your account safe', to: '/guides/security' },
          ],
        },
        {
          title: 'Accept payments',
          items: [
            { label: 'Overview', to: '/merchants' },
            { label: 'Online payments', to: '/merchants/online-payments' },
            { label: 'Refunds', to: '/merchants/refunds' },
            { label: 'Go-live checklist', to: '/merchants/going-live' },
          ],
        },
        {
          title: 'Developers',
          items: [
            { label: 'Overview', to: '/developers' },
            { label: 'Sandbox', to: '/developers/sandbox' },
            { label: 'Authentication', to: '/developers/authentication' },
            { label: 'Obsidian Pay API', to: '/api/core/obsidian-pay-api' },
            { label: 'Payments API', to: '/api/gateway/obsidian-pay-payments-api' },
          ],
        },
        {
          title: 'More',
          items: [
            { label: 'Error codes', to: '/developers/reference/errors' },
            { label: 'Changelog', to: '/developers/reference/changelog' },
            { label: 'obsidianpay.bz', href: 'https://obsidianpay.bz' },
            { label: 'GitHub', href: 'https://github.com/ObsidianPay/core-docs' },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} Obsidian Pay, Belize.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'csharp', 'http', 'php', 'python', 'java'],
    },
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 3,
    },
    // The request tester's code samples.
    languageTabs: [
      { highlight: 'bash', language: 'curl', logoClass: 'curl' },
      { highlight: 'javascript', language: 'nodejs', logoClass: 'nodejs' },
      { highlight: 'python', language: 'python', logoClass: 'python' },
      { highlight: 'php', language: 'php', logoClass: 'php' },
      { highlight: 'csharp', language: 'csharp', logoClass: 'csharp' },
      { highlight: 'java', language: 'java', logoClass: 'java', variant: 'unirest' },
    ],
  } satisfies Preset.ThemeConfig,
};

export default config;
