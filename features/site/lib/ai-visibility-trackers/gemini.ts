import { FREE_SCORE, DEMO, PROMPT_STEPS } from './shared'
import type { TrackerEngine } from './types'

export const GEMINI: TrackerEngine = {
  slug: 'gemini',
  name: 'Gemini',
  status: 'tracked',
  seo: {
    title: 'Gemini Visibility Tracker: How Gemini Describes Your Brand',
    description:
      'Track whether Gemini recommends your brand, how accurately it describes you, which sources back its answers and who it puts beside you.',
    keywords: [
      'Gemini visibility tracker',
      'Google Gemini brand mentions',
      'track brand in Gemini',
      'Gemini AI visibility',
      'Google-Extended',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: "Track your brand's visibility in",
    accent: 'Gemini',
    sub: "Gemini answers questions inside Google's assistant. See how it introduces your brand and who it puts beside you.",
    primary: FREE_SCORE,
    secondary: DEMO,
  },
  example: {
    label: 'Tracked prompt',
    prompt: 'Recommend a payroll tool for a growing startup',
    answer:
      'A few options fit growing teams: **Competitor A** for multi-country payroll, **Your brand** for simple setup…',
    note: 'Gemini can draw on live search results for some answers, which changes the sources it shows.',
    statsTitle: 'Your standing on Gemini',
    stats: [
      { label: 'Recommended', value: 'Yes', tone: 'good' },
      { label: 'Description accurate', value: 'Mostly' },
      { label: 'Web search used', value: 'Yes' },
      { label: 'Sentiment', value: 'Positive', tone: 'good' },
    ],
    sourcesTitle: 'Sources behind the answer',
    sources: [
      { domain: 'competitor-a.example', kind: 'Competitor' },
      { domain: 'review-hub.example', kind: 'Review site' },
      { domain: 'yourbrand.example', kind: 'Your site' },
    ],
  },
  features: {
    title: 'What you can track in Gemini',
    items: [
      {
        label: 'Recommendations',
        question: 'Are you suggested?',
        body: 'Being recommended, told apart from only being mentioned.',
      },
      {
        label: 'Descriptions',
        question: 'What are you known for?',
        body: 'The strengths and limits Gemini attaches to your brand.',
      },
      {
        label: 'Sources',
        question: 'What supports it?',
        body: 'The pages behind answers that used live search.',
      },
      {
        label: 'Competitors',
        question: 'Who appears with you?',
        body: 'Share of voice across the same prompts.',
      },
    ],
  },
  how: [
    "Gemini is Google's AI assistant. It answers from what its model knows and, for some questions, checks or adds current information from the web.",
    'Gemini is a different surface from Google AI Overviews, so the answers and sources can differ. A brand can be named in one and missing from the other, which is why both are worth tracking if Google matters to your buyers.',
  ],
  table: {
    title: 'What we track in Gemini',
    rows: [
      ['Recommended', 'Whether Gemini suggests you, not only names you.'],
      ['Description accuracy', 'Whether the facts it gives about you are right.'],
      ['Web search used', 'Whether the answer drew on live web results.'],
      ['Sources', 'The pages behind answers that used search.'],
      ['Share of voice', 'Your mentions compared with competitors.'],
    ],
  },
  act: [
    'Read how Gemini describes you and compare it with your own facts. If the description is wrong or vague, fix the pages and profiles it relies on before anything else.',
    'Then look at the sources behind answers that used search. Make sure your name, category and facts are the same everywhere, and track again after you update them.',
  ],
  steps: PROMPT_STEPS('Gemini', 'records recommendations, descriptions and sources from'),
  shapes: [
    {
      tag: 'Google controls',
      title: 'Decide on Google-Extended',
      body: 'This robots.txt token controls whether Google may use your content for Gemini training and grounding. It does not affect Google Search.',
    },
    {
      tag: 'Entity clarity',
      title: 'Make your entity clear',
      body: 'One name, one category and Organization schema reduce mix-ups with similar brands.',
    },
    {
      tag: 'Search strength',
      title: 'Stay strong in Search',
      body: 'When Gemini checks the web, it relies on what it can find about you.',
    },
  ],
  missing: [
    {
      tag: 'Entity',
      title: 'Brand name is unclear',
      body: 'A name shared with other companies can lead to mix-ups.',
    },
    {
      tag: 'Search',
      title: 'Weak web presence',
      body: 'Answers that use search rely on what can be found about you.',
    },
    {
      tag: 'Facts',
      title: 'Conflicting information',
      body: 'Different prices or descriptions across sites weaken an answer.',
    },
  ],
  faq: [
    {
      question: 'How is Gemini different from Google AI Overviews?',
      answer:
        "Gemini is Google's assistant, used in its own app. AI Overviews are summaries inside Google Search. They can give different answers, so track both.",
    },
    {
      question: 'Does Google-Extended affect my Google rankings?',
      answer: 'No. Google-Extended does not affect inclusion or ranking in Google Search.',
    },
    {
      question: 'Why does Gemini describe my brand incorrectly?',
      answer:
        'It may be relying on old or conflicting information. Update your own pages and the third-party profiles that describe you, then check again over time.',
    },
    {
      question: 'Does Gemini always search the web?',
      answer:
        "No. It may answer from the model's knowledge or use search for some questions. Tracking shows which happened for each answer.",
    },
    {
      question: 'Should I track Gemini separately from AI Overviews?',
      answer:
        'Yes. They are different Google surfaces, and a brand can appear in one and not the other.',
    },
    {
      question: 'How do I make my brand clearer to Gemini?',
      answer:
        'Use one consistent name and category, publish Organization schema on your site, and keep facts the same across your site and profiles.',
    },
  ],
}
