import { DEMO, FEATURE_PATHS, FREE_SCORE, featureBreadcrumb, otherFeatures } from './shared'
import type { FeaturePageContent } from './types'

const FACT_SHEET = `Brand name: [your brand]
What we do: [one-line description]
Founded: [year]
Headquarters: [city, country]
Pricing: Starts at [amount] per month (checked on [date])
Free trial: [Yes or No, number of days]
Key features: [feature 1], [feature 2], [feature 3]
Integrations: [list]
Not offered: [anything buyers often assume you offer]
Official pages: [pricing URL], [features URL], [help URL]`

const FACT_PROMPTS = `How much does [your brand] cost?
Does [your brand] have a free trial?
Does [your brand] integrate with [tool]?
Where is [your brand] based?
What does [your brand] do?`

export const FACT_CHECK: FeaturePageContent = {
  path: FEATURE_PATHS.factCheck,
  badge: 'Guide · Fact check',
  seo: {
    title: 'Fix What AI Gets Wrong About Your Brand',
    description:
      'Find wrong prices, features and company details in AI answers about your brand, trace the likely source and fix it.',
    keywords: [
      'AI brand fact check',
      'AI wrong information about my brand',
      'correct ChatGPT about my company',
    ],
  },
  breadcrumb: featureBreadcrumb('Fact check', FEATURE_PATHS.factCheck),
  hero: {
    headline: 'Fix what AI gets wrong about your brand',
    sub: 'Wrong price, missing feature, old company details. Track the questions buyers ask about you, read the answers, and correct what feeds them.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Claims to check',
        rows: [
          { label: '“No free trial”', meta: 'ChatGPT', value: 'Wrong', tone: 'bad' },
          { label: '“Starts at $49 a month”', meta: 'Gemini', value: 'Outdated', tone: 'warn' },
          {
            label: '“Integrates with Shopify”',
            meta: 'Perplexity',
            value: 'Correct',
            tone: 'good',
          },
          { label: '“No WordPress plugin”', meta: 'Claude', value: 'Wrong', tone: 'bad' },
        ],
      },
      {
        title: 'How to correct: free trial',
        rows: [
          { label: 'Your fact', meta: 'Free trial is available', value: 'Fact sheet' },
          { label: 'Likely source', meta: 'old-directory.example', value: 'Cited', tone: 'warn' },
          { label: 'Next step', meta: 'Ask the directory to update', value: 'Outreach' },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'facts-how',
      eyebrow: 'With signalor.ai',
      title: 'What you can do today',
      intro:
        'signalor.ai does not check claims for you automatically. It gives you the answers and sources to check them quickly.',
      cards: [
        {
          label: 'Prompts',
          title: 'Ask the factual questions',
          body: 'Track the price, trial and feature questions buyers ask.',
        },
        {
          label: 'Answers',
          title: 'Read what each engine says',
          body: 'Open the full answer from every engine you track.',
        },
        {
          label: 'Sources',
          title: 'See where it came from',
          body: 'Check the pages cited next to a wrong claim.',
        },
        {
          label: 'Follow-up',
          title: 'Verify the fix',
          body: 'Compare the next analysis after the source is updated.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'facts-why',
      eyebrow: 'Why it happens',
      title: 'Why AI gets facts about brands wrong',
      paragraphs: [
        'AI answers are built from many sources, and those sources can be old, conflicting or incomplete. When information is missing, an answer may fill the gap with a guess.',
        'Brands with similar names, and brands with little clear information online, are mixed up more easily.',
      ],
    },
    {
      kind: 'cards',
      id: 'facts-types',
      eyebrow: 'What to look for',
      title: 'Types of mistakes',
      intro: 'Check each claim against your own facts.',
      cards: [
        {
          label: 'Error',
          title: 'Outdated',
          body: 'A price, feature or policy that was true once.',
        },
        { label: 'Error', title: 'Wrong', body: 'A claim that was never true.' },
        {
          label: 'Error',
          title: 'Mixed up',
          body: 'Details taken from a different brand with a similar name.',
        },
        {
          label: 'Error',
          title: 'Missing',
          body: 'A key feature or product line AI never mentions.',
        },
      ],
    },
    {
      kind: 'copy',
      id: 'facts-prompts',
      eyebrow: 'Prompts',
      title: 'Prompts that surface factual errors',
      intro: 'Add these to your tracked prompts, replacing the brand and tool names.',
      text: FACT_PROMPTS,
    },
    {
      kind: 'copy',
      id: 'facts-sheet',
      eyebrow: 'Template',
      title: 'Brand fact sheet template',
      intro:
        'Keep one source of truth that you can check AI answers against and share with your team.',
      text: FACT_SHEET,
      note: 'Fill it in with facts you can prove, and update it whenever pricing or features change.',
    },
    {
      kind: 'prose',
      id: 'facts-source',
      eyebrow: 'The fix',
      title: 'Fix the source, not just the answer',
      paragraphs: [
        'You cannot edit an AI answer directly. What you can change is the information it draws on. Update your own pages so the correct fact is stated plainly and visibly, with a date where it helps.',
        'Then ask third-party sites that carry the old fact to update it, and run the same prompt again later to see whether the answer improved. Not every odd answer is a mistake, so read each one before acting.',
      ],
    },
    {
      kind: 'table',
      id: 'facts-example',
      eyebrow: 'Example',
      title: 'From wrong claim to fix',
      intro: 'The examples use a fictional brand.',
      head: ['Claim', 'Likely cause', 'What to do'],
      rows: [
        [
          '“No free trial”',
          'An old pricing page',
          'Update the page, then ask directories to update their listings.',
        ],
        [
          '“Starts at $49 a month”',
          'An outdated review',
          'State current pricing in plain text and ask the reviewer to update it.',
        ],
        ['“Integrates with Shopify”', 'Correct', 'No action. Keep the integration page current.'],
      ],
    },
    {
      kind: 'cards',
      id: 'facts-owners',
      eyebrow: 'Who owns it',
      title: 'Different mistakes need different owners',
      cards: [
        {
          label: 'Marketing',
          title: 'Your own pages',
          body: 'Update pricing, feature and policy pages.',
        },
        {
          label: 'Support',
          title: 'Help content',
          body: 'Keep help articles consistent with the product.',
        },
        {
          label: 'PR',
          title: 'Third parties',
          body: 'Ask directories and publishers to correct listings.',
        },
        {
          label: 'Product',
          title: 'Product facts',
          body: 'Confirm what is true before anyone changes a page.',
        },
      ],
    },
    {
      kind: 'steps',
      id: 'facts-routine',
      eyebrow: 'Routine',
      title: 'A simple monthly routine',
      intro: [
        'Each month, read the answers to your factual prompts, note the wrong claims, fix the sources, and check those prompts again after the next analysis. Keep a short log so you can see which fixes worked and which sources are slow to update.',
      ],
      heading: 'Three steps',
      steps: [
        { title: 'Write down your facts', body: 'Confirm what is true today with the fact sheet.' },
        { title: 'Read the answers', body: 'Check each factual claim against the sheet.' },
        {
          title: 'Correct the sources',
          body: 'Update your pages and ask third parties to update theirs.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'Why does AI get facts about my brand wrong?',
      answer:
        'It may rely on old pages, conflicting listings or a guess where information is missing.',
    },
    {
      question: 'Does signalor.ai check facts automatically?',
      answer:
        'Not yet. signalor.ai tracks the answers and the sources they cite, so you can spot wrong claims and trace them quickly.',
    },
    {
      question: 'Can signalor.ai change the AI’s answer directly?',
      answer:
        'No tool can. You correct your own content and third-party sources, then check whether answers improve.',
    },
    {
      question: 'Which facts should I check first?',
      answer:
        'Start with the facts buyers use to decide: price, plans, free trial, key features, integrations and where you operate.',
    },
    {
      question: 'How often should I check what AI says about me?',
      answer:
        'Monthly, and straight after you change pricing, launch a product or update policies.',
    },
    {
      question: 'Should I publish a facts page?',
      answer:
        'A clear page that states your key facts in plain text is useful to people and to AI. Keep it accurate and dated, and update it when anything changes.',
    },
  ],
  explore: otherFeatures('factCheck'),
}
