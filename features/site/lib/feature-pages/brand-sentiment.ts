import { DEMO, FEATURE_PATHS, FREE_SCORE, featureBreadcrumb, otherFeatures } from './shared'
import type { FeaturePageContent } from './types'

const PROMPTS = `Is [your brand] good for small agencies?
What are the pros and cons of [your brand]?
What do customers say about [your brand]?
Is [your brand] worth the price?
What are the biggest complaints about [your brand]?
[Your brand] vs [competitor]: which one is better?`

export const BRAND_SENTIMENT: FeaturePageContent = {
  path: FEATURE_PATHS.sentiment,
  badge: 'Feature · Brand sentiment',
  seo: {
    title: 'AI Brand Sentiment Analysis',
    description:
      'See whether AI engines describe your brand positively, neutrally or negatively, engine by engine, and read the answers behind it.',
    keywords: ['AI brand sentiment', 'brand sentiment in ChatGPT', 'AI reputation monitoring'],
  },
  breadcrumb: featureBreadcrumb('Brand sentiment', FEATURE_PATHS.sentiment),
  hero: {
    headline: 'How AI describes your brand',
    sub: 'Being mentioned is only half the story. See whether each AI engine talks about you positively, neutrally or negatively, and read the answers behind it.',
    primary: FREE_SCORE,
    secondary: DEMO,
    board: [
      {
        title: 'Sentiment by engine',
        rows: [
          { label: 'ChatGPT', meta: '14 tracked answers', value: 'Positive', tone: 'good' },
          { label: 'Gemini', meta: '12 tracked answers', value: 'Neutral', tone: 'neutral' },
          { label: 'Perplexity', meta: '13 tracked answers', value: 'Positive', tone: 'good' },
          { label: 'Claude', meta: '11 tracked answers', value: 'Negative', tone: 'bad' },
        ],
      },
      {
        title: 'Answers to read',
        rows: [
          { label: 'Pros and cons of your brand', meta: 'Claude', value: 'Negative', tone: 'bad' },
          { label: 'Is it worth the price?', meta: 'Gemini', value: 'Neutral' },
          {
            label: 'Best tool for small agencies',
            meta: 'ChatGPT',
            value: 'Positive',
            tone: 'good',
          },
        ],
      },
    ],
  },
  blocks: [
    {
      kind: 'cards',
      id: 'sentiment-features',
      eyebrow: 'What you get',
      title: 'Clear answers, with the evidence behind them',
      cards: [
        {
          label: 'Tone',
          title: 'Positive, neutral or negative',
          body: 'Sentiment for every tracked answer that names you.',
        },
        {
          label: 'By engine',
          title: 'Where it differs',
          body: 'See which AI engine is warmest or coolest about you.',
        },
        {
          label: 'Evidence',
          title: 'The exact wording',
          body: 'Open the answer behind any score and read it in full.',
        },
        {
          label: 'Over time',
          title: 'Run against run',
          body: 'Compare each analysis with the last to see whether the tone is moving.',
        },
      ],
    },
    {
      kind: 'prose',
      id: 'sentiment-what',
      eyebrow: 'The basics',
      title: 'What is AI brand sentiment?',
      paragraphs: [
        'AI brand sentiment is the tone AI engines use when they describe your brand. Each mention can be positive, neutral or negative, and answers often repeat the same points, such as “easy to set up” or “expensive”.',
        'Those points are what AI is likely to repeat to your next buyer. That matters because a buyer may act on an answer without visiting several websites.',
      ],
    },
    {
      kind: 'table',
      id: 'sentiment-measures',
      eyebrow: 'Three measures',
      title: 'Visibility, sentiment and recommendation',
      intro: 'Three different questions about the same answer.',
      head: ['Measure', 'Question it answers', 'Example'],
      rows: [
        ['Visibility', 'Does AI name my brand?', 'Named in 6 of 10 tracked answers'],
        [
          'Sentiment',
          'How does AI describe my brand?',
          'Praised for setup, criticised for reporting',
        ],
        ['Recommendation', 'Does AI suggest my brand?', 'Listed first on a shortlist'],
      ],
    },
    {
      kind: 'cards',
      id: 'sentiment-sources',
      eyebrow: 'Where it comes from',
      title: 'The tone usually reflects sources, not opinion',
      cards: [
        {
          label: 'Source',
          title: 'Your own pages',
          body: 'How you describe your product, pricing and policies.',
        },
        {
          label: 'Source',
          title: 'Reviews and forums',
          body: 'What customers write about you in public.',
        },
        {
          label: 'Source',
          title: 'Articles and lists',
          body: 'How publishers and comparison pages frame you.',
        },
        {
          label: 'Source',
          title: 'Older information',
          body: 'Pages that are out of date but still easy to find.',
        },
      ],
    },
    {
      kind: 'cards',
      id: 'sentiment-example',
      eyebrow: 'A worked example',
      title: 'What to do when AI repeats a concern',
      cards: [
        {
          label: 'The pattern',
          title: '“Powerful but hard to learn”',
          body: 'AI keeps describing your tool this way.',
        },
        {
          label: 'Check it',
          title: 'Is it true today?',
          body: 'Look at onboarding, docs and recent reviews.',
        },
        {
          label: 'Fix the cause',
          title: 'Improve the basics',
          body: 'Improve the onboarding page and publish a getting-started guide.',
        },
        {
          label: 'Re-check',
          title: 'Run the prompts again',
          body: 'Compare the next analysis with the last one.',
        },
      ],
    },
    {
      kind: 'copy',
      id: 'sentiment-prompts',
      eyebrow: 'Prompts',
      title: 'Prompts that surface sentiment',
      intro: 'Add these to your tracked prompts, replacing the brand and competitor names.',
      text: PROMPTS,
    },
    {
      kind: 'cards',
      id: 'sentiment-teams',
      eyebrow: 'Who uses it',
      title: 'Different teams act on the same findings',
      cards: [
        {
          label: 'Marketing',
          title: 'Messaging',
          body: 'Spot which strengths AI repeats and which to say more clearly.',
        },
        {
          label: 'Product',
          title: 'Feedback',
          body: 'See which concerns keep coming back in answers.',
        },
        {
          label: 'PR and communications',
          title: 'Reputation',
          body: 'Catch an unfair or outdated description early.',
        },
        {
          label: 'Founders',
          title: 'Positioning',
          body: 'Check whether the story you tell matches the story AI tells.',
        },
      ],
    },
    {
      kind: 'steps',
      id: 'sentiment-how',
      eyebrow: 'How it works',
      title: 'How to read a sentiment report',
      intro: [
        'Start with the split of positive, neutral and negative answers, then read a sample of the answers behind it. A rising negative share matters less than why it is rising.',
        'Compare engines. If one engine is more negative than the others, look at the sources it cites. If a competitor comes up more warmly in the same answers, look at how their pages and reviews explain the same strength.',
      ],
      heading: 'From answer to action',
      steps: [
        { title: 'Track prompts', body: 'Include reputation and comparison questions.' },
        {
          title: 'Read the answers',
          body: 'Find the claims that repeat and check whether they are true.',
        },
        { title: 'Act', body: 'Fix the product issue, update the page or correct the source.' },
      ],
    },
  ],
  faq: [
    {
      question: 'What is AI brand sentiment?',
      answer:
        'It is the tone AI answers use when they describe your brand: positive, neutral or negative.',
    },
    {
      question: 'Can I change how AI describes my brand?',
      answer:
        'You cannot edit AI answers. You can fix real problems, publish accurate information and improve the sources AI relies on.',
    },
    {
      question: 'How is this different from review monitoring?',
      answer:
        'Review monitoring reads what customers write. This reads what AI engines say when someone asks about you.',
    },
    {
      question: 'How is brand sentiment scored?',
      answer:
        'Each tracked answer that names your brand is marked positive, neutral or negative, and you can compare the split across engines and over time. Always read a sample of the answers behind a score.',
    },
    {
      question: 'Can I see which sources shape the sentiment?',
      answer:
        'Where an answer shows its sources, yes. Open the answer, see which pages were cited and check whether they are accurate and current.',
    },
    {
      question: 'How often should I check sentiment?',
      answer:
        'Weekly or monthly suits most brands, and again after a product, pricing or reputation change.',
    },
  ],
  explore: otherFeatures('sentiment'),
}
