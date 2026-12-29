import { DEMO, FEATURE_PATHS, FREE_SCORE, featureBreadcrumb, otherFeatures } from './shared'
import type { FeaturePageContent } from './types'

// Every check named here runs in the Site Audit (backend: codoseo_checks.json).
export const SITEMAP_AUDIT: FeaturePageContent = {
  path: FEATURE_PATHS.sitemapAudit,
  badge: 'Feature · Sitemap audit',
  seo: {
    title: 'Sitemap Audit for AI Search',
    description:
      'Compare your sitemap with your live pages. Find missing, broken and blocked pages that search and AI engines can’t read, and get the fix for each one.',
    keywords: ['sitemap audit', 'XML sitemap checker', 'AI crawlability audit'],
  },
  breadcrumb: featureBreadcrumb('Sitemap audit', FEATURE_PATHS.sitemapAudit),
  hero: {
    headline: 'Make sure AI can find every page that matters',
    sub: 'We compare your sitemap with the pages on your site, show what is missing, broken or blocked, and give you the fix for each one.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Sitemap problems',
        rows: [
          {
            label: 'Pages missing from the sitemap',
            meta: 'store.example/collections/new',
            value: '6 pages',
            tone: 'warn',
          },
          {
            label: 'Listed, but the page is broken',
            meta: 'store.example/old-offer',
            value: '3 pages',
            tone: 'bad',
          },
          {
            label: 'Listed, but set to noindex',
            meta: 'store.example/size-guide',
            value: '1 page',
            tone: 'bad',
          },
          {
            label: 'Listed, but points to another page',
            meta: 'store.example/shoes?sort=new',
            value: '2 pages',
            tone: 'warn',
          },
        ],
      },
      {
        title: 'AI bots on your homepage',
        rows: [
          { label: 'GPTBot', meta: 'ChatGPT', value: 'Gets the page', tone: 'good' },
          { label: 'OAI-SearchBot', meta: 'ChatGPT search', value: 'Gets the page', tone: 'good' },
          { label: 'ClaudeBot', meta: 'Claude', value: 'Gets the page', tone: 'good' },
          { label: 'PerplexityBot', meta: 'Perplexity', value: 'Blocked', tone: 'bad' },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'sitemap-features',
      eyebrow: 'What you get',
      title: 'What the audit checks',
      cards: [
        {
          label: 'Sitemap',
          title: 'Your list against your pages',
          body: 'Pages the sitemap leaves out, and listed pages that are broken, blocked or replaced.',
        },
        {
          label: 'Access',
          title: 'Can each page be opened?',
          body: 'Errors, redirect chains, noindex tags and robots.txt rules that keep readers out.',
        },
        {
          label: 'AI bots',
          title: 'Which AI bots get in',
          body: 'We visit your homepage as the bots behind ChatGPT, Claude, Perplexity and others.',
        },
        {
          label: 'Fixes',
          title: 'An action for each problem',
          body: 'Every problem becomes an action with the pages it affects.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'sitemap-what',
      eyebrow: 'The basics',
      title: 'What is a sitemap audit?',
      paragraphs: [
        'A sitemap is a file that lists the pages you want search engines and AI bots to find. A sitemap audit checks that list against your real site.',
        'Sitemaps go out of date quietly. A page is deleted, a product is renamed, a new section never gets added. Bots then waste visits on dead addresses and can miss the pages you care about.',
      ],
    },
    {
      kind: 'table',
      id: 'sitemap-problems',
      eyebrow: 'Problems',
      title: 'What we find, and why it matters',
      head: ['Problem', 'Why it matters', 'The usual fix'],
      rows: [
        [
          'No sitemap',
          'Bots can only find pages by following links.',
          'Create one and name it in robots.txt.',
        ],
        [
          'Page not in the sitemap',
          'A page you want found may be found late, or not at all.',
          'Add it to the sitemap.',
        ],
        [
          'Listed page is broken',
          'Bots are sent to a page that doesn’t open.',
          'Restore the page or remove it from the list.',
        ],
        [
          'Listed page is noindex',
          'You ask for a visit, then tell the bot to ignore the page.',
          'Remove the tag, or remove the page from the list.',
        ],
        [
          'Listed page points elsewhere',
          'The list names a copy instead of the main page.',
          'List the main page only.',
        ],
      ],
    },
    {
      kind: 'cards',
      id: 'sitemap-first',
      eyebrow: 'Priorities',
      title: 'What to fix first',
      intro: 'Start with the problems that keep a page from being read at all.',
      cards: [
        {
          label: 'First',
          title: 'Bots that are blocked',
          body: 'If a bot can’t open your site, nothing else on this list helps it.',
        },
        {
          label: 'Second',
          title: 'Broken pages on the list',
          body: 'Restore the page, redirect it, or take it off the sitemap.',
        },
        {
          label: 'Third',
          title: 'Key pages left out',
          body: 'Add your product, category, pricing and location pages.',
        },
        {
          label: 'Last',
          title: 'Mixed signals',
          body: 'Take off pages set to noindex and copies that point to a main page.',
        },
      ],
    },
    {
      kind: 'copy',
      id: 'sitemap-example',
      eyebrow: 'Example',
      title: 'What a clean sitemap looks like',
      intro: 'One entry for each main page, with the date it last changed.',
      text: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://store.example/</loc>
    <lastmod>2026-12-01</lastmod>
  </url>
  <url>
    <loc>https://store.example/collections/new</loc>
    <lastmod>2026-12-15</lastmod>
  </url>
</urlset>`,
      note: 'Then add this line to robots.txt, with your own address: Sitemap: https://store.example/sitemap.xml',
    },
    {
      kind: 'steps',
      id: 'sitemap-how',
      eyebrow: 'How it works',
      title: 'From audit to fixed pages',
      heading: 'Three steps',
      steps: [
        { title: 'Add your site', body: 'Enter your address. The audit runs with your analysis.' },
        {
          title: 'Review the problems',
          body: 'See each problem with the pages it affects, most serious first.',
        },
        {
          title: 'Fix and check again',
          body: 'Work through the actions, then run your analysis again to confirm.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'What is a sitemap audit?',
      answer:
        'A check of your sitemap against your real site. It finds pages the sitemap leaves out, and listed pages that are broken, blocked or replaced by another page.',
    },
    {
      question: 'Do AI engines use sitemaps?',
      answer:
        'A sitemap helps search engines and other bots discover your pages. It doesn’t guarantee that an AI engine will read or cite them.',
    },
    {
      question: 'Do you change my sitemap?',
      answer:
        'No. The audit only reads your site. You get the problems, the pages they affect and the fix.',
    },
    {
      question: 'What if my site has no sitemap?',
      answer:
        'The audit says so and still checks the pages it can reach by following links on your site.',
    },
    {
      question: 'How often should I check my sitemap?',
      answer:
        'After any change to your site’s structure, such as a redesign or a batch of new pages. Otherwise once a month is enough.',
    },
  ],
  explore: otherFeatures('sitemapAudit'),
}
