import { FREE_SCORE, DEMO, PROMPT_STEPS } from './shared'
import type { TrackerEngine } from './types'

export const PERPLEXITY: TrackerEngine = {
  slug: 'perplexity',
  name: 'Perplexity',
  status: 'tracked',
  seo: {
    title: 'Perplexity Visibility Tracker: Track Your Citations in Perplexity',
    description:
      'See which of your pages Perplexity cites, where they sit in its source list, which competitor and review pages appear beside you, and what changed since last run.',
    keywords: [
      'Perplexity visibility tracker',
      'Perplexity citations',
      'track brand in Perplexity',
      'get cited by Perplexity',
      'PerplexityBot',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: "Track your brand's citations in",
    accent: 'Perplexity',
    sub: 'Perplexity shows its sources with every answer. See which ones are yours, which are your competitors’ and which you can earn.',
    primary: FREE_SCORE,
    secondary: DEMO,
  },
  example: {
    label: 'Tracked prompt',
    prompt: 'What is the most reliable email marketing platform?',
    answer:
      'Reliability depends on deliverability and support. **Competitor A** [1] is widely used, while **Your brand** [2]…',
    note: 'Numbered citations make Perplexity one of the clearest places to see which pages drive an answer.',
    statsTitle: 'Your standing on Perplexity',
    stats: [
      { label: 'Your domain cited', value: 'Yes', tone: 'good' },
      { label: 'Citation position', value: 'Source 2 of 6' },
      { label: 'Brand named in answer', value: 'Yes', tone: 'good' },
      { label: 'Competitors cited', value: '1' },
    ],
    sourcesTitle: 'Citation list',
    sources: [
      { domain: 'competitor-a.example', kind: 'Competitor' },
      { domain: 'yourbrand.example', kind: 'Your site' },
      { domain: 'reviews.example', kind: 'Review site' },
    ],
  },
  features: {
    title: 'What you can track in Perplexity',
    items: [
      {
        label: 'Citations',
        question: 'Which pages appear?',
        body: 'Every page cited for each tracked prompt.',
      },
      {
        label: 'Order',
        question: 'Where are you cited?',
        body: "Your place in Perplexity's numbered source list.",
      },
      {
        label: 'Domains',
        question: 'Who does it trust?',
        body: 'Sources grouped into competitors, media, blogs and forums.',
      },
      {
        label: 'Movement',
        question: 'New or lost?',
        body: 'Sources that appeared or dropped since the last run.',
      },
    ],
  },
  how: [
    'Perplexity searches the web for each question and writes an answer with numbered sources next to the claims. That makes it one of the clearest places to see which pages shape an answer.',
    'On Perplexity, being cited matters as much as being named. Check which of your pages are cited, where they sit in the list and which competitor or review pages sit beside you.',
  ],
  table: {
    title: 'What we track in Perplexity',
    rows: [
      ['Cited domain', 'Whether your site appears in the source list.'],
      ['Citation position', 'Where your source sits in the numbered list.'],
      ['Brand named in answer', 'Whether the text itself mentions you.'],
      ['Competitor citations', 'Which competitor or review sources appear.'],
      ['New and lost sources', 'Sources that appeared or dropped since the last run.'],
    ],
  },
  act: [
    'Open your cited pages and the competitor pages cited beside you. Ask why each was chosen: a clear fact, a comparison table, a recent date or a trusted site.',
    'Then keep two lists: pages on your site that could be more specific, and third-party sources you are missing from. Re-run the prompts to see whether new sources appear and your position improves.',
  ],
  steps: PROMPT_STEPS('Perplexity', 'records citations, their order and the brands named by'),
  shapes: [
    {
      tag: 'Crawler access',
      title: 'Allow PerplexityBot',
      body: 'Check robots.txt and firewall rules so your pages can be indexed.',
    },
    {
      tag: 'Citable facts',
      title: 'Publish citable facts',
      body: 'Original data, clear definitions and comparison tables give an answer something to quote.',
    },
    {
      tag: 'Source placement',
      title: 'Get onto cited sites',
      body: 'Target the reviews and lists that already appear for your prompts.',
    },
  ],
  missing: [
    {
      tag: 'Access',
      title: 'PerplexityBot blocked',
      body: 'If the bot cannot read your page, Perplexity cannot cite it.',
    },
    {
      tag: 'Presence',
      title: 'Not on the cited review sites',
      body: 'Perplexity often leans on lists and reviews, so a missing listing becomes a missing citation.',
    },
    {
      tag: 'Quotability',
      title: 'Pages lack specific facts',
      body: 'Clear numbers, definitions and tables give an answer something to cite.',
    },
  ],
  faq: [
    {
      question: 'How do I get cited by Perplexity?',
      answer:
        'Make your pages crawlable, answer specific questions clearly and earn mentions on sites Perplexity already cites for your topic. No method guarantees a citation.',
    },
    {
      question: 'What is the difference between a mention and a citation?',
      answer:
        'A mention names your brand in the answer. A citation links to a page as a source. You can have one without the other.',
    },
    {
      question: 'Can signalor.ai show competitor citations?',
      answer:
        'Yes. It shows the sources cited for your tracked prompts, including pages from competitors and third parties.',
    },
    {
      question: 'Is being source 1 better than source 5?',
      answer:
        'A higher position can be more visible, but no position guarantees a click. Compare positions over time rather than relying on one run.',
    },
    {
      question: 'Which robots.txt rules affect Perplexity?',
      answer:
        'PerplexityBot indexes pages for Perplexity search. Perplexity-User fetches a page when a user asks about it. The free AI crawler checker shows how your robots.txt treats both.',
    },
    {
      question: 'Can I track Perplexity answers over time?',
      answer:
        'Yes. Add your prompts, and each run records the answer, the sources and any change since the last one.',
    },
  ],
}
