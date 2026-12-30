import type { FeaturePageContent } from './types'

const PATH = '/security'
const POLICY = { label: 'Read the privacy policy', href: '/policy' }
const EMAIL = { label: 'Email our team', href: 'mailto:legal@optiminastic.com' }

export const SECURITY: FeaturePageContent = {
  path: PATH,
  badge: 'Trust · Security · Privacy',
  seo: {
    title: 'Security and Privacy',
    description:
      'See what data signalor.ai collects, how it is encrypted and retained, which providers process it, and how to access or delete your information.',
    keywords: ['signalor.ai security', 'signalor.ai privacy', 'data protection'],
  },
  breadcrumb: [
    { name: 'Home', path: '/' },
    { name: 'Security and privacy', path: PATH },
  ],
  hero: {
    headline: 'Security and privacy',
    sub: 'What signalor.ai collects, how it is protected, who helps process it and how you stay in control. Summarised from our privacy policy.',
    primary: POLICY,
    secondary: EMAIL,
  },
  blocks: [
    {
      kind: 'cards',
      id: 'security-protect',
      eyebrow: 'Safeguards',
      title: 'How your data is protected',
      intro: 'The safeguards in place today.',
      cards: [
        {
          label: 'In transit',
          title: 'TLS encryption',
          body: 'Data moving between your browser and signalor.ai is encrypted.',
        },
        {
          label: 'Credentials',
          title: 'Encrypted at rest',
          body: 'Integration sign-in tokens are encrypted where they are stored.',
        },
        {
          label: 'Access',
          title: 'Least privilege',
          body: 'Access is limited to what each role needs, with regular monitoring.',
        },
        {
          label: 'Payments',
          title: 'No full card numbers',
          body: 'Dodo Payments processes payments. We keep payment, subscription and invoice IDs.',
        },
      ],
    },
    {
      kind: 'table',
      id: 'security-collect',
      eyebrow: 'Data',
      title: 'What we collect, and why',
      head: ['Type', 'What it includes', 'Why'],
      rows: [
        [
          'Account',
          'Email, name, password hash, sign-in identifiers',
          'To create and secure your account',
        ],
        [
          'Workspace inputs',
          'URLs, brands, competitors, prompts and other content you add',
          'To run your analyses',
        ],
        [
          'Integrations',
          'Google Analytics 4 and Shopify tokens and metadata',
          'To read the data you connect',
        ],
        [
          'Results',
          'Page content, schema, scores and AI-generated reports',
          'To show findings and history',
        ],
        ['Billing', 'Payment, subscription and invoice IDs', 'To manage your plan'],
        [
          'Usage and device',
          'Logs, IP address, browser, device, referrer, timestamps',
          'To operate and protect the service',
        ],
      ],
    },
    {
      kind: 'cards',
      id: 'security-providers',
      eyebrow: 'Providers',
      title: 'Who helps us process it',
      intro:
        'The providers named in our privacy policy. Each processes only what it needs for its part of the service.',
      cards: [
        {
          label: 'Payments',
          title: 'Dodo Payments',
          body: 'Payments, subscriptions and invoices.',
        },
        {
          label: 'Sign-in and analytics',
          title: 'Google',
          body: 'Google sign-in, and Google Analytics 4 when you connect it.',
        },
        {
          label: 'Store data',
          title: 'Shopify',
          body: 'Store data when you connect the Shopify integration.',
        },
        {
          label: 'AI processing',
          title: 'Google Gemini',
          body: 'Entity extraction, AI visibility checks and competitor discovery.',
        },
        {
          label: 'Infrastructure',
          title: 'Hosting providers',
          body: 'Compute, storage, email delivery and monitoring.',
        },
        {
          label: 'Retention',
          title: 'Up to 90 days',
          body: 'Crawl snapshots and integration data, unless you ask for earlier deletion.',
        },
      ],
    },
    {
      kind: 'steps',
      id: 'security-control',
      eyebrow: 'Your rights',
      title: 'You stay in control',
      heading: 'Three things you can do',
      steps: [
        {
          title: 'Connect only what you need',
          body: 'Integrations are optional, and each one can be disconnected.',
        },
        {
          title: 'Ask for your data',
          body: 'Request access, correction, a copy or a restriction on processing.',
        },
        { title: 'Delete it', body: 'Request deletion, object to processing or withdraw consent.' },
      ],
    },
    {
      kind: 'table',
      id: 'security-glossary',
      eyebrow: 'Glossary',
      title: 'Plain-language glossary',
      intro: 'Terms used on this page.',
      head: ['Term', 'What it means'],
      rows: [
        [
          'TLS',
          'A standard way of encrypting data as it travels between your browser and a website.',
        ],
        ['Encryption at rest', 'Encrypting stored data so it cannot be read without the key.'],
        [
          'OAuth token',
          'A key that lets one app read data from another without storing your password.',
        ],
        ['Least privilege', 'Giving people and systems only the access they need.'],
        ['Retention', 'How long data is kept before it is deleted.'],
        [
          'Subprocessor',
          'A company that helps process data on our behalf, for example for payments or hosting.',
        ],
        [
          'Standard Contractual Clauses',
          'Legal terms used to protect personal data when it moves between countries.',
        ],
        ['Personal data', 'Information that can identify a person, such as an email address.'],
      ],
    },
  ],
  faq: [
    {
      question: 'Is my data encrypted?',
      answer:
        'Data is encrypted with TLS while it travels. Sensitive credentials, such as integration sign-in tokens, are also encrypted at rest.',
    },
    {
      question: 'Does signalor.ai store my card details?',
      answer:
        'No. Payments are handled by Dodo Payments, and signalor.ai does not store full card numbers.',
    },
    {
      question: 'How long do you keep my data?',
      answer:
        'Personal data is kept while your account is active or as needed for legal, dispute or enforcement purposes. Crawl snapshots and integration data are kept for up to 90 days, unless you ask for earlier deletion or your subscription needs longer.',
    },
    {
      question: 'What happens when I disconnect an integration?',
      answer: 'Access stops and the stored tokens are deleted or invalidated.',
    },
    {
      question: 'Can I ask for my data to be deleted?',
      answer:
        'Yes. Email legal@optiminastic.com. Requests are answered within the timeframes the law sets.',
    },
    {
      question: 'Where is my data processed?',
      answer:
        'Data may be processed in countries other than your own. International transfers rely on mechanisms such as Standard Contractual Clauses.',
    },
  ],
  explore: [
    { href: '/policy', title: 'Privacy policy', description: 'The full legal text.' },
    { href: '/terms', title: 'Terms of service', description: 'The rules for using signalor.ai.' },
    {
      href: '/integration',
      title: 'Integrations',
      description: 'What you can connect, and what each one reads.',
    },
  ],
}
