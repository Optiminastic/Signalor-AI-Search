import { FREE_SCORE, DEMO, PROMPT_STEPS } from './shared'
import type { TrackerEngine } from './types'

export const CLAUDE: TrackerEngine = {
  slug: 'claude',
  name: 'Claude',
  status: 'tracked',
  seo: {
    title: 'Claude Visibility Tracker: See What Claude Says About Your Brand',
    description:
      'Track whether Claude includes your brand when it compares tools, the caveats it attaches, the pages it cites and the competitors named beside you.',
    keywords: [
      'Claude visibility tracker',
      'Claude AI brand mentions',
      'track brand in Claude',
      'ClaudeBot',
      'Claude-SearchBot',
      'AI visibility tracker',
    ],
  },
  hero: {
    headline: "Track your brand's visibility in",
    accent: 'Claude',
    sub: 'Teams use Claude to research and compare tools. See whether your brand makes the comparison and how it is judged.',
    primary: FREE_SCORE,
    secondary: DEMO,
  },
  example: {
    label: 'Tracked prompt',
    prompt: 'Compare help desk tools for a small SaaS company',
    answer:
      '**Competitor A** has deep automation. **Your brand** is simpler to run for a small team, though…',
    note: 'Claude can search the web and cite sources when web search is turned on.',
    statsTitle: 'Your standing on Claude',
    stats: [
      { label: 'Included in comparison', value: 'Yes', tone: 'good' },
      { label: 'Caveat attached', value: 'Limited reporting', tone: 'bad' },
      { label: 'Web search used', value: 'Yes' },
      { label: 'Sources cited', value: '3' },
    ],
    sourcesTitle: 'Pages Claude cited',
    sources: [
      { domain: 'competitor-a.example/pricing', kind: 'Competitor' },
      { domain: 'yourbrand.example/docs', kind: 'Your site' },
      { domain: 'reviews.example', kind: 'Review site' },
    ],
  },
  features: {
    title: 'What you can track in Claude',
    items: [
      {
        label: 'Comparisons',
        question: 'Do you make the list?',
        body: 'Comparison and alternative prompts, not only your brand name.',
      },
      {
        label: 'Trade-offs',
        question: 'What caveats follow you?',
        body: 'The limits Claude mentions next to your strengths.',
      },
      {
        label: 'Sources',
        question: 'Which pages are cited?',
        body: 'The sources behind answers that used web search.',
      },
      {
        label: 'Gaps',
        question: 'Where are you absent?',
        body: 'Missed prompts, turned into content tasks.',
      },
    ],
  },
  how: [
    'Claude is often used for research, comparison and writing. It answers from what it learned in training, and can search the web and cite sources when web search is available.',
    'Because so many questions to Claude ask it to compare, such as "compare X and Y", track comparison and alternative prompts as well as plain category questions.',
  ],
  table: {
    title: 'What we track in Claude',
    rows: [
      ['Included in comparison', 'Whether you make the list when Claude compares options.'],
      ['Caveats', 'The limits Claude attaches to your strengths.'],
      ['Sources', 'Pages cited when web search is used.'],
      ['Web search used', 'Whether the answer came from live search or model knowledge.'],
      ['Competitors named', 'Which competitors appear on the same prompts.'],
    ],
  },
  act: [
    'Start with the comparison prompts. Note whether you appear, how you are described and which caveats come with you. A caveat that keeps repeating deserves a page that answers it honestly.',
    'Then check that your pricing, features and documentation can be read without a login. Re-run the same prompts after you publish and compare the new answers with the old.',
  ],
  steps: PROMPT_STEPS('Claude', 'records comparisons, caveats and sources from'),
  shapes: [
    {
      tag: 'Crawler access',
      title: 'Know the three bots',
      body: 'ClaudeBot collects for training, Claude-SearchBot supports search results and Claude-User fetches pages a user asks about.',
    },
    {
      tag: 'Comparisons',
      title: 'Publish honest comparisons',
      body: 'Clear pages on who you suit, and who you do not, are useful evidence.',
    },
    {
      tag: 'Public docs',
      title: 'Keep docs open',
      body: 'Public documentation and pricing help an assistant answer detailed questions.',
    },
  ],
  missing: [
    {
      tag: 'Information',
      title: 'Little public detail',
      body: 'Claude can only compare what is described clearly somewhere it can find.',
    },
    {
      tag: 'Docs',
      title: 'Pricing and docs are hidden',
      body: 'Pages behind a login or a form are hard to use in an answer.',
    },
    {
      tag: 'Caveats',
      title: 'A concern is never addressed',
      body: 'If a limit keeps appearing, a clear page about it can help.',
    },
  ],
  faq: [
    {
      question: 'How can I see what Claude says about my brand?',
      answer:
        'Track your buyer questions in Signalor.ai to see the answers, mentions and sentiment over time.',
    },
    {
      question: 'Which robots.txt rules affect Claude?',
      answer:
        'Anthropic uses ClaudeBot, Claude-SearchBot and Claude-User for different purposes. Set a rule for each according to your policy, and check them with the free AI crawler checker.',
    },
    {
      question: "Are Claude's answers the same as ChatGPT's?",
      answer:
        'Not necessarily. The models and sources differ, so your visibility can differ between them.',
    },
    {
      question: 'Does Claude always search the web?',
      answer:
        'No. It may answer from its training, or search when web search is available. Tracking records which sources appeared, if any.',
    },
    {
      question: 'Can I stop Claude using my content for training?',
      answer:
        "You can add a rule for ClaudeBot in robots.txt. Check Anthropic's current documentation for how its bots behave.",
    },
    {
      question: 'What should I track for Claude?',
      answer:
        'Comparison and alternative prompts, research-style questions and brand questions, since these are common ways people use it.',
    },
  ],
}
