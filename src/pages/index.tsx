import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';

const AUDIENCES = [
  {
    title: 'Use Obsidian Pay',
    text: 'Your wallet and card: sending money, topping up, paying in shops and online, and keeping your account safe.',
    to: '/guides',
    cta: 'Read the guides',
  },
  {
    title: 'Accept payments',
    text: 'Take payments on your website, with payment links and in your shop. Refunds, webhooks and getting paid.',
    to: '/merchants',
    cta: 'Start taking payments',
  },
  {
    title: 'Build on the API',
    text: 'Authentication, conventions and every endpoint, for apps and for merchant servers.',
    to: '/developers',
    cta: 'Developer docs',
  },
  {
    title: 'API reference',
    text: 'Every endpoint with its fields and responses, and a tester to send real requests from the page.',
    to: '/api/core/obsidian-pay-api',
    cta: 'Open the reference',
  },
];

const QUICK = [
  ['Open an account', '/guides/getting-started'],
  ['Pay online with your card', '/guides/paying-online'],
  ['Add Pay with Obsidian to a site', '/merchants/online-payments'],
  ['Refund a payment', '/merchants/refunds'],
  ['Sign in to the API', '/developers/authentication'],
  ['Check a webhook signature', '/developers/webhooks'],
  ['Error codes', '/developers/reference/errors'],
  ["What's new", '/developers/reference/changelog'],
];

export default function Home(): JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout title="Documentation" description={siteConfig.tagline}>
      <header className="hero hero--obsidian">
        <div className="container">
          <Heading as="h1">Obsidian Pay documentation</Heading>
          <p className="hero__subtitle">{siteConfig.tagline}.</p>
        </div>
      </header>
      <main className="container">
        <div className="audience-grid">
          {AUDIENCES.map((a) => (
            <Link key={a.to} className="audience-card" to={a.to}>
              <Heading as="h3">{a.title}</Heading>
              <p>{a.text}</p>
              <span>{a.cta} →</span>
            </Link>
          ))}
        </div>
        <Heading as="h2">Popular</Heading>
        <ul className="quick-links margin-bottom--xl">
          {QUICK.map(([label, to]) => (
            <li key={to}>
              <Link to={to}>{label}</Link>
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
