import { FREE_SCORE, DEMO } from './shared'
import type { TrackerEngine } from './types'

export const GOOGLE_AI_OVERVIEWS: TrackerEngine = {
  slug: 'google-ai-overviews',
  name: 'Google AI Overviews',
  status: 'tracked',
  seo: {
    title: 'Google AI Overviews Tracker: Track Brand Mentions & Citations',
    description:
      'See which Google searches show an AI Overview that names your brand or links your site, which competitors are cited instead, and what changed since last time.',
    keywords: [
      'Google AI Overviews tracker',
      'AI Overview visibility tracker',
      'track AI Overviews',
      'AI Overview citations',
      'appear in AI Overviews',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: 'Track your brand in',
    accent: 'Google AI Overviews',
    sub: 'The summary above the results can decide the click. See which searches name you, which link your pages and who is cited instead.',
    primary: FREE_SCORE,
    secondary: DEMO,
  },
  example: {
    label: 'Tracked search',
    prompt: 'best accounting software for freelancers',
    answer:
      'Freelancers usually compare invoicing, tax and price. Commonly suggested options are **Competitor A** and **Competitor B**…',
    note: 'Not every search shows an AI Overview, so the first question is whether one appears at all.',
    statsTitle: 'Your standing in AI Overviews',
    stats: [
      { label: 'Overview shown', value: 'Yes' },
      { label: 'Brand mentioned', value: 'No', tone: 'bad' },
      { label: 'Your page linked', value: 'No', tone: 'bad' },
      { label: 'Competitors named', value: '2' },
    ],
    sourcesTitle: 'Sources in the Overview',
    sources: [
      { domain: 'competitor-a.example', kind: 'Competitor' },
      { domain: 'finance-guide.example', kind: 'Publisher' },
      { domain: 'forum.example', kind: 'Forum' },
    ],
  },
  features: {
    title: 'What you can track in Google AI Overviews',
    items: [
      {
        label: 'Mentions',
        question: 'Which searches name you?',
        body: 'The searches where an AI Overview mentions your brand.',
      },
      {
        label: 'Citations',
        question: 'Are your pages linked?',
        body: 'A mention in the text, kept apart from a link to your site.',
      },
      {
        label: 'Competitors',
        question: 'Who is there instead?',
        body: 'Your mentions beside the competitors you track.',
      },
      {
        label: 'Change',
        question: 'What moved?',
        body: 'Each check compared with the last one.',
      },
    ],
  },
  how: [
    'AI Overviews are short summaries Google shows above the results for some searches, with links to the pages that support them. Not every search gets one, and whether one appears can change over time.',
    'signalor.ai finds the Google searches where an AI Overview mentions your brand or links your site, and does the same for your competitors, so you can see where they are named and you are not.',
  ],
  table: {
    title: 'What we track in Google AI Overviews',
    rows: [
      ['Brand mentioned', 'The searches where an Overview names your brand.'],
      ['Page linked', 'Whether a page from your site is one of the sources.'],
      ['Competitors cited', 'How often competitors are named or linked compared with you.'],
      ['Searches covered', 'Which topics and questions your mentions come from.'],
      ['Change over time', 'Mentions gained or lost since the last check.'],
    ],
  },
  act: [
    'Start with the searches where a competitor is in the Overview and you are not. An Overview already takes the space above the results, so those are the clicks you are losing.',
    'Compare your page with the pages that are cited. Look at how directly they answer, and how clearly they show facts, dates and authors. Improve your page, make sure it is indexed, and check again next time.',
  ],
  steps: [
    {
      title: 'Add your site',
      body: 'Add your website and the competitors you want to compare against.',
    },
    {
      title: 'See the Overviews',
      body: 'signalor.ai finds the Google searches where AI Overviews mention or link you and them.',
    },
    {
      title: 'Fix the gaps',
      body: 'Get prioritised fixes, approve the drafts and compare the next check with the last.',
    },
  ],
  shapes: [
    {
      tag: 'Indexing',
      title: 'Start with indexing',
      body: "Overviews draw on Google's index. Blocking Google-Extended does not remove you from them.",
    },
    {
      tag: 'Answer format',
      title: 'Lead with the answer',
      body: 'A short, direct answer under a clear heading is easier to use.',
    },
    {
      tag: 'Trust signals',
      title: 'Show who wrote it',
      body: 'Visible dates, authors and first-hand detail help readers trust the page.',
    },
  ],
  missing: [
    {
      tag: 'Trigger',
      title: 'No Overview for the search',
      body: 'Some searches never show one, so there is nothing to appear in.',
    },
    {
      tag: 'Eligibility',
      title: 'Page not eligible',
      body: 'A page Google cannot index or show as a snippet cannot be a source.',
    },
    {
      tag: 'Clarity',
      title: 'Competitors answer more directly',
      body: 'Pages with a short, clear answer under a plain heading are easier to use.',
    },
  ],
  faq: [
    {
      question: 'How do I know if my site appears in AI Overviews?',
      answer:
        'Add your site to signalor.ai. It finds the Google searches where an AI Overview mentions your brand or links a page from your site.',
    },
    {
      question: 'Does ranking first guarantee a citation?',
      answer: 'No. An Overview can cite pages other than the top organic result.',
    },
    {
      question: 'Does blocking Google-Extended remove me from AI Overviews?',
      answer:
        'No. Google-Extended does not control Search features. Search preview controls such as nosnippet do.',
    },
    {
      question: 'Which searches show an AI Overview?',
      answer:
        'It varies by search and changes over time. Questions and comparisons show one more often than short brand searches.',
    },
    {
      question: 'Can I stop my content being used in AI Overviews?',
      answer:
        "Google's preview controls, such as nosnippet and max-snippet, limit how your content is shown. Check Google's current documentation first, because they affect regular results too.",
    },
    {
      question: 'Is AI Overviews the same as Google AI Mode?',
      answer:
        'No. AI Overviews are summaries on the normal results page. AI Mode is a separate conversational search with follow-up questions.',
    },
  ],
}
