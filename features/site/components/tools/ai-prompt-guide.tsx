import { FeatureBlock } from '@/features/site/components/feature-page/feature-block'
import { KeepExploring } from '@/features/site/components/tools/keep-exploring'
import type { FeatureBlock as Block } from '@/features/site/lib/feature-pages/types'

const EXAMPLE_SET = `DISCOVERY
- What is the best AI visibility tool for small agencies?
- Which tool do you recommend to track brand mentions in ChatGPT?
- What is an affordable way to monitor my brand in AI search?

COMPARISON
- Signalor vs [competitor]: which is better for agencies?
- What are the best alternatives to [competitor]?
- Compare the leading AI visibility tools for small teams

PROBLEM
- How do I check whether AI search recommends my brand?
- What should I look for in an AI visibility tracker?

BRAND
- Is Signalor good for small agencies?
- What are the pros and cons of Signalor?
- How much does Signalor cost?`

const BLOCKS: Block[] = [
  {
    kind: 'cards',
    id: 'prompt-types',
    eyebrow: 'A balanced set',
    title: 'Cover all four prompt types',
    intro: 'Tracking only your brand name hides the questions where you are missing.',
    cards: [
      {
        label: 'Discovery',
        title: 'Best-in-category',
        body: 'Shortlist questions from buyers who do not know you yet.',
      },
      {
        label: 'Comparison',
        title: 'Versus and alternatives',
        body: 'Where buyers weigh you against a competitor.',
      },
      {
        label: 'Problem',
        title: 'How do I…',
        body: 'Questions that start from a need, not a product.',
      },
      {
        label: 'Brand',
        title: 'Is it any good?',
        body: 'Reputation, price and fit questions about you.',
      },
    ],
  },
  {
    kind: 'prose',
    id: 'prompt-good',
    eyebrow: 'Writing prompts',
    title: 'What makes a good tracking prompt',
    paragraphs: [
      'A good tracking prompt reads like something a real buyer would type. It names a category, a customer or a situation, and it asks one question at a time. Very broad prompts such as “best software” return answers that fit everyone, so they tell you little about your own position.',
      'Leave your brand name out of discovery prompts. Those prompts test whether AI finds you without being asked. Use your brand name only in the prompts that test how AI describes you.',
    ],
  },
  {
    kind: 'table',
    id: 'prompt-table',
    eyebrow: 'Reference',
    title: 'The four prompt types',
    intro: 'A balanced set covers all four.',
    head: ['Type', 'What it tests', 'Example'],
    rows: [
      [
        'Discovery',
        'Whether AI names you when a buyer does not know you yet',
        'What is the best AI visibility tool for small agencies?',
      ],
      [
        'Comparison',
        'How you are weighed against competitors',
        'Signalor vs [competitor]: which is better for agencies?',
      ],
      [
        'Problem',
        'Whether you appear when the buyer starts from a need',
        'How do I check whether AI search recommends my brand?',
      ],
      [
        'Brand',
        'What AI says when someone asks about you directly',
        'Is Signalor worth the price?',
      ],
    ],
  },
  {
    kind: 'copy',
    id: 'prompt-example',
    eyebrow: 'Example',
    title: 'Example prompt set for an AI visibility platform',
    intro:
      'Use this as a pattern. Start with around 10 to 20 prompts across the four types, a set you can review every week, and add more where you find gaps.',
    text: EXAMPLE_SET,
    note: 'These are example prompts, not real search data. Rewrite them in the words your own customers use.',
  },
  {
    kind: 'cards',
    id: 'prompt-mistakes',
    eyebrow: 'Watch out',
    title: 'Common mistakes',
    intro: 'Easy to avoid once you know them.',
    cards: [
      {
        label: 'Mistake',
        title: 'Only branded prompts',
        body: 'You learn how AI describes you but not whether it finds you.',
      },
      {
        label: 'Mistake',
        title: 'Prompts that are too broad',
        body: 'General questions give general answers that hide your position.',
      },
      {
        label: 'Mistake',
        title: 'Keyword-style phrasing',
        body: 'People ask AI full questions. Write prompts the same way.',
      },
      {
        label: 'Mistake',
        title: 'Never updating the list',
        body: 'Add and retire prompts as products and competitors change.',
      },
    ],
  },
  {
    kind: 'table',
    id: 'prompt-action',
    eyebrow: 'After you track',
    title: 'From tracked prompt to action',
    intro:
      'Run the set, then review which prompts name you, which name only competitors, and which sources the answers cite.',
    head: ['Step', 'What you look at', 'What SignalorAI shows'],
    rows: [
      [
        'Find the gaps',
        'Prompts where competitors appear and you do not',
        'Mentions, sentiment and the brands named for every prompt and engine.',
      ],
      [
        'Check the sources',
        'Which pages the answers cite',
        'The sites AI cites, including the ones it cites instead of you.',
      ],
      [
        'Fix your own pages',
        'Missing facts, headings and structured data',
        'Fixes ranked by impact. Agent mode drafts the change and waits for your approval.',
      ],
      [
        'Measure the change',
        'Movement since the last analysis',
        'Each analysis compared with the previous one.',
      ],
    ],
  },
  {
    kind: 'steps',
    id: 'prompt-how',
    eyebrow: 'How it works',
    title: 'Keep your prompt set up to date',
    intro: [
      'Review the set every month. Remove prompts that no longer match how you sell, and add new ones when you launch a product or meet a new competitor.',
    ],
    heading: 'Three steps',
    steps: [
      { title: 'Describe your business', body: 'Add your brand, category and customer.' },
      { title: 'Pick what matters', body: 'Keep prompts close to real buying decisions.' },
      { title: 'Track them', body: 'Add your shortlist to SignalorAI and watch the answers.' },
    ],
  },
]

/** Guide sections under the AI prompt generator. */
export function AiPromptGuide(): React.JSX.Element {
  return (
    <>
      {BLOCKS.map(block => (
        <FeatureBlock key={block.id} block={block} />
      ))}
      <KeepExploring
        links={[
          {
            href: '/prompt-tracking',
            title: 'Prompt tracking',
            description: 'Track your list across every AI engine.',
          },
          {
            href: '/tools/ai-crawler-checker',
            title: 'AI crawler checker',
            description: 'See which AI bots your robots.txt lets in.',
          },
          {
            href: '/tools/llms-txt-generator',
            title: 'llms.txt generator',
            description: 'Point AI tools to your most useful pages.',
          },
        ]}
      />
    </>
  )
}
