import { FREE_SCORE, DEMO, PROMPT_STEPS } from './shared'
import type { TrackerEngine } from './types'

export const CHATGPT: TrackerEngine = {
  slug: 'chatgpt',
  name: 'ChatGPT',
  status: 'tracked',
  seo: {
    title: 'ChatGPT Visibility Tracker: See If ChatGPT Mentions Your Brand',
    description:
      'Track whether ChatGPT names your brand for the questions buyers ask, where you sit in its shortlist, how it describes you and which pages it cites. Free score.',
    keywords: [
      'ChatGPT visibility tracker',
      'ChatGPT brand mentions',
      'track brand in ChatGPT',
      'ChatGPT rank tracker',
      'ChatGPT citations',
      'OAI-SearchBot',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: "Track your brand's visibility in",
    accent: 'ChatGPT',
    sub: 'Buyers ask ChatGPT for a shortlist. See whether you are on it, what it says about you and which pages it relied on.',
    primary: FREE_SCORE,
    secondary: DEMO,
  },
  example: {
    label: 'Tracked prompt',
    prompt: 'What is the best project management tool for agencies?',
    answer:
      'For agencies, popular options include **Competitor A**, **Your brand** and Competitor B. Competitor A is often chosen for client reporting…',
    note: 'ChatGPT can answer from what the model knows or search the web first. Sources appear when it searches.',
    statsTitle: 'Your standing on ChatGPT',
    stats: [
      { label: 'Brand mentioned', value: 'Yes', tone: 'good' },
      { label: 'Position in list', value: '2nd of 4' },
      { label: 'Web search used', value: 'Yes' },
      { label: 'Sentiment', value: 'Positive', tone: 'good' },
      { label: 'Your page cited', value: 'No', tone: 'bad' },
    ],
    sourcesTitle: 'Pages ChatGPT searched',
    sources: [
      { domain: 'reviews.example', kind: 'Review site' },
      { domain: 'competitor-a.example', kind: 'Competitor' },
      { domain: 'forum.example', kind: 'Forum' },
    ],
  },
  features: {
    title: 'What you can track in ChatGPT',
    items: [
      {
        label: 'Mentions',
        question: 'Are you named?',
        body: 'How often your brand appears across your buyer prompts.',
      },
      {
        label: 'Position',
        question: 'First or fifth?',
        body: 'The order ChatGPT lists you and your competitors in.',
      },
      {
        label: 'Sources',
        question: 'What did it read?',
        body: 'Every page it cited when it searched the web.',
      },
      {
        label: 'Narrative',
        question: 'How are you described?',
        body: 'Outdated or negative descriptions, caught early.',
      },
    ],
  },
  how: [
    'ChatGPT can answer from what its model learned in training, or search the web and use what it finds. When it searches, it shows the sources it used. That is why the same question can name different brands on different days.',
    "signalor.ai asks ChatGPT's model your questions with web search on, the way a buyer's question is usually answered, and repeats them on a schedule. One manual check tells you little; the same prompts tracked over weeks show whether you are gaining or losing ground.",
  ],
  table: {
    title: 'What we track in ChatGPT',
    rows: [
      ['Mention rate', 'The share of tracked prompts where ChatGPT names your brand.'],
      ['Position', 'Where you sit when ChatGPT lists several brands.'],
      ['Sentiment', 'Whether the description is positive, neutral or negative.'],
      ['Cited pages', 'The pages ChatGPT showed when it searched the web.'],
      ['Share of voice', 'Your mentions compared with competitors on the same prompts.'],
    ],
  },
  act: [
    'Sort your prompts into three groups: ones that name you, ones that name only competitors, and ones that name nobody useful. The second group is your priority.',
    'For each missed prompt, open the pages ChatGPT cited. If they are review sites or round-ups that skip you, a listing or a clear mention there can do more than a new page on your own site.',
  ],
  steps: PROMPT_STEPS('ChatGPT', 'records mentions, position, sentiment and sources from'),
  shapes: [
    {
      tag: 'Crawler access',
      title: 'Let search bots in',
      body: 'Allow OAI-SearchBot so your pages can appear in ChatGPT search. GPTBot is for model training and is a separate choice.',
    },
    {
      tag: 'Third-party proof',
      title: 'Earn third-party mentions',
      body: 'Reviews, comparisons and forum threads shape which brands get shortlisted.',
    },
    {
      tag: 'Page content',
      title: 'Answer the question directly',
      body: 'Put clear facts, pricing and use cases near the top of your key pages.',
    },
  ],
  missing: [
    {
      tag: 'Awareness',
      title: 'Little for ChatGPT to find',
      body: 'Newer or smaller brands may have too little public coverage to be picked up.',
    },
    {
      tag: 'Competition',
      title: 'Competitors have more coverage',
      body: 'Brands with more reviews and articles are easier to name.',
    },
    {
      tag: 'Access',
      title: 'Search bot blocked',
      body: 'If OAI-SearchBot cannot read your pages, ChatGPT search cannot use them.',
    },
  ],
  faq: [
    {
      question: 'How do I check if ChatGPT mentions my brand?',
      answer:
        'Add the questions your buyers ask to signalor.ai. It runs them, records whether your brand appears and shows who was named instead.',
    },
    {
      question: 'Do GPTBot and OAI-SearchBot do the same thing?',
      answer:
        'No. OAI-SearchBot is used to show pages in ChatGPT search, while GPTBot collects content for model training. You can set separate robots.txt rules for each.',
    },
    {
      question: 'Why does ChatGPT give different answers to the same prompt?',
      answer:
        'Answers vary between runs, users and locations. Tracking the same prompts over time gives a more reliable picture than a single manual check.',
    },
    {
      question: 'Does ChatGPT always show sources?',
      answer:
        "No. Sources usually appear only when ChatGPT searches the web. Answers from the model's own knowledge may show none.",
    },
    {
      question: 'How is a mention different from a recommendation?',
      answer:
        'A mention names your brand. A recommendation suggests it as a good choice. Track both, because you can be in a list without being the brand it advises.',
    },
    {
      question: 'How many prompts should I track in ChatGPT?',
      answer:
        'Start with 10 to 20 prompts across discovery, comparison, problem and brand questions, then add more where you find gaps.',
    },
  ],
}
