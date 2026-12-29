import type { FaqEntry } from '@/features/site/components/home/FaqSection'

export interface Card {
  eyebrow?: string
  title: string
  text: string
}

export interface Fact {
  value: string
  label: string
}

/** The engines the campaign pages name, in this order. */
export const CAMPAIGN_ENGINES = ['ChatGPT', 'Perplexity', 'Claude', 'Gemini'] as const

export const HERO_EYEBROW = 'AI visibility · GEO · AEO'
/** The ad landing pages' shared headline and the line under it. */
/** `No.\u00a01` is joined by a non-breaking space, so the line never ends on "No.". */
export const LANDING_HEADLINE = 'Rank your brand No.\u00a01 on the internet'
export const LANDING_ENROLL_LINE = "Enroll in the world's most powerful SEO agent."
export const HERO_TEXT =
  "Your buyers ask AI before they ask you. signalor.ai tracks the answers across the top AI engines, finds what's missing, and drafts the fix for your approval."

export const FACTS: readonly Fact[] = [
  { value: String(CAMPAIGN_ENGINES.length), label: 'AI engines tracked' },
  { value: '10', label: 'GEO pillars scored 0 to 100' },
  { value: 'Weekly', label: 're-checks of every prompt' },
  { value: '~60s', label: 'to your first score' },
]

export const AGENT_CARDS: readonly Card[] = [
  {
    eyebrow: 'Content',
    title: 'Rewrites the pages AI reads',
    text: 'Front-loads key facts, fixes headings and adds dates, so engines can quote you.',
  },
  {
    eyebrow: 'On-site',
    title: 'Ships schema and meta for you',
    text: 'Auto-fix structured data and meta on Shopify and WordPress, or hand it to your dev.',
  },
  {
    eyebrow: 'Off-page',
    title: 'Closes citation gaps with rivals',
    text: 'Finds the sources AI cites for competitors and shows how to earn a place there.',
  },
  {
    eyebrow: 'Community',
    title: 'Drafts Reddit and Quora replies',
    text: 'Spots threads AI already cites. You write or edit the reply. signalor.ai never posts for you.',
  },
  {
    eyebrow: 'Content',
    title: 'Turns answer gaps into FAQs',
    text: 'Your weakest prompts become an FAQ section, the format AI pulls from most.',
  },
  {
    eyebrow: 'Reporting',
    title: 'Re-checks and proves the change',
    text: 'Every analysis compares with the last, so you see what moved after each fix.',
  },
]

export const SIGNAL_CARDS: readonly Card[] = [
  {
    eyebrow: 'Signals',
    title: 'Know what buyers ask AI',
    text: 'Track prompts by type and intent, with your rank, mentions and sentiment on each.',
  },
  {
    eyebrow: 'Visibility',
    title: 'See what each engine says back',
    text: 'Visibility, share of voice and sentiment for ChatGPT, Claude, Gemini, Perplexity and more.',
  },
  {
    eyebrow: 'Citations',
    title: 'See which sources shape the answer',
    text: 'Citation changes and domain analysis show who AI trusts in your category.',
  },
]

export const PLAN_CARDS: readonly Card[] = [
  {
    eyebrow: 'Days 1–30',
    title: 'Fix the foundations',
    text: 'Technical and schema fixes so AI can read and trust your site.',
  },
  {
    eyebrow: 'Days 31–60',
    title: 'Strengthen your content',
    text: 'Clear answers, dates and authors on the pages buyers ask about.',
  },
  {
    eyebrow: 'Days 61–90',
    title: 'Earn citations',
    text: 'Backlinks, mentions and replies on the sites AI already trusts.',
  },
  {
    eyebrow: 'Every fix',
    title: 'Forecast to go-live',
    text: "A date for each deliverable, based on your own team's turnaround.",
  },
]

export const RESULT_FACTS: readonly Fact[] = [
  { value: '+24%', label: 'AI visibility vs. previous analysis' },
  { value: '+18%', label: 'Share of voice vs. previous analysis' },
  { value: '+12%', label: 'Citation share vs. previous analysis' },
  { value: '+9 pts', label: 'Sentiment vs. previous analysis' },
]

export const STACK_CARDS: readonly Card[] = [
  { title: 'Shopify & WordPress', text: 'Apply schema and meta fixes without code' },
  { title: 'Google Analytics', text: 'See AI traffic next to visibility' },
  { title: 'API & MCP', text: 'Pull your AI visibility data into your own tools' },
  { title: 'Export data', text: 'Share reports with clients and leadership' },
  { title: 'Multi-brand workspaces', text: 'Switch between brands and clients in one click' },
]

export const FAQ: readonly FaqEntry[] = [
  {
    question: 'What is signalor.ai?',
    answer:
      'signalor.ai is an AI visibility and GEO platform. It shows how ChatGPT, Perplexity, Claude and Gemini mention your brand, which sources they cite, and what to fix on your site first.',
  },
  {
    question: 'How is a GEO score different from AI visibility?',
    answer:
      'Your GEO score summarises what the audit finds on your page, such as how clearly it explains your offering. AI visibility shows how often your brand appears in AI answers to the questions you track.',
  },
  {
    question: 'Can I see which sources AI cites?',
    answer:
      'Yes. Open a tracked answer to see the sources it cites and the brands it mentions. You can use this to check whether AI cited a page on your site, a competitor’s site or a third-party source.',
  },
  {
    question: 'How do I check if AI recommends my brand?',
    answer:
      'Track questions buyers ask about your category, such as “What are the best CRM tools for small businesses?” signalor.ai shows which AI models mention or recommend your brand in their answers.',
  },
  {
    question: 'How can I improve my website’s visibility in AI search?',
    answer:
      'Start by checking whether your key pages clearly explain what you offer and answer common buyer questions. A signalor.ai GEO audit checks your content, structured data and technical setup, then shows which fixes to prioritise.',
  },
  {
    question: 'How can I compare my brand’s AI visibility with competitors?',
    answer:
      'Track your brand and competitors across the same buyer questions and AI models. signalor.ai shows how often each brand appears and helps you spot questions where competitors are recommended and your brand is missing.',
  },
  {
    question: 'Which AI engines does signalor.ai track?',
    answer:
      'signalor.ai tracks brand presence and citations across four AI engines: ChatGPT (OpenAI), Perplexity, Claude (Anthropic) and Gemini (Google).',
  },
  {
    question: 'How do I get started with signalor.ai?',
    answer:
      "Paste any public URL into the free analyzer at signalor.ai. You'll get a GEO score, citation signals, and a prioritised fix list, with no install required. Create an account when you want to save runs and track changes over time.",
  },
  {
    question: 'Does signalor.ai work with Shopify and WordPress?',
    answer:
      'Yes. signalor.ai offers a Shopify integration that scores product and content pages, and a self-hosted WordPress plugin (signalor-geo) that surfaces recommendations and applies one-click schema fixes inside the WordPress admin.',
  },
]

export interface CardGroup {
  id: string
  title: string
  text: string
  cards: readonly Card[]
}

export const FEATURE_GROUPS: readonly CardGroup[] = [
  {
    id: 'use-agent-heading',
    title: 'Your GEO agent does the work. You approve it.',
    text: 'It finds the fixes worth making, drafts them, and asks before anything goes live.',
    cards: AGENT_CARDS,
  },
  {
    id: 'use-signals-heading',
    title: 'Grounded in the signals AI actually uses',
    text: 'Every prompt, answer, source and sentiment for your brand, in one place.',
    cards: SIGNAL_CARDS,
  },
  {
    id: 'use-plan-heading',
    title: 'A plan that knows how long things take',
    text: 'Your 30-60-90 day roadmap forecasts when each fix goes live, and when AI should notice it.',
    cards: PLAN_CARDS,
  },
]
