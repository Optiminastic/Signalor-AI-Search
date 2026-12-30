import { DEMO, FEATURE_PATHS, FREE_SCORE, featureBreadcrumb, otherFeatures } from './shared'
import type { FeaturePageContent } from './types'

export const SEARCH_VOLUME: FeaturePageContent = {
  path: FEATURE_PATHS.searchVolume,
  badge: 'Feature · Search demand',
  seo: {
    title: 'Search Demand for AI Prompts',
    description:
      'See roughly how many people search for the questions you track in AI, so you can tell a prompt worth winning from one nobody asks.',
    keywords: ['AI search volume', 'prompt search volume', 'search demand for AI prompts'],
  },
  breadcrumb: featureBreadcrumb('Search demand', FEATURE_PATHS.searchVolume),
  hero: {
    headline: 'Know which prompts are worth winning',
    sub: 'Every tracked prompt shows roughly how many people search for that question each month, so you can put your effort where the demand is.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Tracked prompts',
        rows: [
          {
            label: 'Best AI visibility tool for agencies',
            meta: 'You are mentioned',
            value: '1,900 / mo',
            tone: 'good',
          },
          {
            label: 'AI visibility tool with client reports',
            meta: 'You are missing',
            value: '320 / mo',
            tone: 'warn',
          },
          {
            label: 'Free AI visibility checker',
            meta: 'You are missing',
            value: '2,400 / mo',
            tone: 'bad',
          },
          {
            label: 'How do I check if ChatGPT mentions my brand for B2B SaaS',
            meta: 'Too long for Google to price',
            value: 'No figure',
          },
        ],
      },
      {
        title: 'What it suggests',
        rows: [
          {
            label: 'Free AI visibility checker',
            meta: 'High demand, not mentioned',
            value: 'Win next',
            tone: 'bad',
          },
          {
            label: 'AI visibility tool with client reports',
            meta: 'Medium demand, not mentioned',
            value: 'Then',
            tone: 'warn',
          },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'volume-features',
      eyebrow: 'What you get',
      title: 'Demand next to every tracked prompt',
      cards: [
        {
          label: 'Demand',
          title: 'Monthly searches',
          body: 'Roughly how many people search for each question.',
        },
        {
          label: 'Priority',
          title: 'Where to start',
          body: 'Read demand next to whether AI mentions you.',
        },
        {
          label: 'Wording',
          title: 'How people ask',
          body: 'Compare the exact questions behind a topic.',
        },
        {
          label: 'Honest gaps',
          title: 'Clear when unknown',
          body: 'Long, conversational prompts are marked rather than guessed.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'volume-source',
      eyebrow: 'Where the numbers come from',
      title: 'Search demand, not a count of AI chats',
      paragraphs: [
        'AI companies do not publish what people ask their assistants, so nobody can give you an exact count of AI prompts. What we can measure is how often people search for the same question on Google.',
        'Signalor.ai looks up monthly Google search volume for each tracked prompt using DataForSEO’s Google Ads data. A question many people search for is very likely asked of AI assistants too, so it is a sound guide to which prompts matter.',
        'Google only prices shorter searches. Prompts over about ten words or 80 characters have no figure, and we show that instead of inventing one.',
      ],
    },
    {
      kind: 'table',
      id: 'volume-compare',
      eyebrow: 'Compared',
      title: 'Search volume and AI prompts',
      intro: 'Related, but not the same thing.',
      head: ['Aspect', 'Google search volume', 'AI prompts'],
      rows: [
        [
          'What is counted',
          'Searches typed into Google each month',
          'Questions asked to AI assistants',
        ],
        ['Typical length', 'A few words', 'A full, conversational question'],
        ['Data available', 'Published through Google Ads', 'Not published by AI companies'],
        [
          'How we use it',
          'As a guide to demand for each prompt',
          'Tracked for mentions, sentiment and sources',
        ],
      ],
    },
    {
      kind: 'table',
      id: 'volume-example',
      eyebrow: 'Example',
      title: 'Reading three prompts',
      intro: 'Demand means more when you read it with your visibility.',
      head: ['Prompt', 'Demand', 'AI mentions you?', 'What it suggests'],
      rows: [
        [
          'Best AI visibility tool for agencies',
          'High',
          'Yes',
          'Protect it: keep the pages AI cites current.',
        ],
        [
          'Free AI visibility checker',
          'High',
          'No',
          'Win it next: a large audience you are missing.',
        ],
        [
          'AI visibility tool with client reports',
          'Medium',
          'No',
          'Worth a page if it fits your product.',
        ],
      ],
    },
    {
      kind: 'prose',
      id: 'volume-mistakes',
      eyebrow: 'Watch out',
      title: 'Common mistakes',
      paragraphs: [
        'Treating search volume as an exact count of AI prompts is the most common one. Use it to compare prompts with each other.',
        'The second is reading high volume as high value. A very popular question may come from people who are only learning, not buying. Read demand together with the intent of the question.',
      ],
    },
    {
      kind: 'steps',
      id: 'volume-how',
      eyebrow: 'How it works',
      title: 'From prompt list to priorities',
      heading: 'Three steps',
      steps: [
        {
          title: 'Track prompts',
          body: 'Add the questions your buyers ask, or start from our suggestions.',
        },
        { title: 'Read demand', body: 'See monthly search volume next to each prompt.' },
        {
          title: 'Pick the next win',
          body: 'Start with high-demand prompts where AI does not mention you yet.',
        },
      ],
    },
  ],
  faq: [
    {
      question: 'Is this AI search volume?',
      answer:
        'It is Google search volume for the same questions. AI companies do not publish prompt data, so search demand is the closest reliable guide.',
    },
    {
      question: 'Where does the data come from?',
      answer:
        'Monthly Google search volume from DataForSEO’s Google Ads data, looked up for each prompt you track.',
    },
    {
      question: 'Why do some prompts have no number?',
      answer:
        'Google only prices shorter searches. Prompts over about ten words or 80 characters show no figure rather than a guess.',
    },
    {
      question: 'Are the numbers exact?',
      answer:
        'They are monthly estimates from Google Ads. Use them to compare prompts with each other, not as an exact count.',
    },
    {
      question: 'Does high volume mean a prompt matters to my business?',
      answer:
        'Not always. A popular question may come from people who are only learning. Read volume together with intent and whether AI mentions you.',
    },
    {
      question: 'How often is volume updated?',
      answer:
        'Figures are reused for a while, because search demand changes slowly, and refreshed after that.',
    },
  ],
  explore: otherFeatures('searchVolume'),
}
