import type { ArticleSettings } from '@/lib/api/content-studio'

export interface StarterTemplate {
  /** "starter-…", never a saved template's number. */
  key: string
  name: string
  description: string
  apply: (base: ArticleSettings) => ArticleSettings
}

type Content = ArticleSettings['content']

function withContent(
  base: ArticleSettings,
  content: Partial<Content>,
  extra: Partial<ArticleSettings> = {},
): ArticleSettings {
  return { ...base, ...extra, content: { ...base.content, ...content } }
}

/** The setups every brand starts with; saved templates sit next to them. */
export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    key: 'starter-how-to',
    name: 'How-to guide',
    description: 'Step-by-step answer to a "how do I" question, with takeaways and FAQs.',
    apply: base =>
      withContent(
        base,
        { article_type: 'how_to', tone: 'friendly', length: 'medium', point_of_view: 'you' },
        {
          structure: { ...base.structure, key_takeaways: true, faqs: true, conclusion: true },
          formatting: { ...base.formatting, lists: true, tables: false },
        },
      ),
  },
  {
    key: 'starter-comparison',
    name: 'Comparison',
    description: 'Side-by-side "X vs Y" with a comparison table and a clear verdict.',
    apply: base =>
      withContent(
        base,
        {
          article_type: 'comparison',
          tone: 'authoritative',
          length: 'long',
          point_of_view: 'neutral',
        },
        {
          formatting: { ...base.formatting, tables: true, lists: true },
          structure: { ...base.structure, key_takeaways: true, faqs: true, conclusion: true },
        },
      ),
  },
  {
    key: 'starter-best-of',
    name: 'Best-of list',
    description: 'A ranked "best options for…" list, each item with who it suits.',
    apply: base =>
      withContent(
        base,
        { article_type: 'listicle', tone: 'conversational', length: 'medium', point_of_view: 'we' },
        {
          formatting: { ...base.formatting, lists: true, tables: true },
          structure: { ...base.structure, key_takeaways: true, faqs: true },
        },
      ),
  },
  {
    key: 'starter-explainer',
    name: 'Explainer & FAQ',
    description: 'A plain-language explanation that answers the related questions directly.',
    apply: base =>
      withContent(
        base,
        { article_type: 'guide', tone: 'professional', length: 'medium', point_of_view: 'we' },
        {
          structure: { ...base.structure, faqs: true, key_takeaways: true, conclusion: true },
        },
      ),
  },
  {
    key: 'starter-buying-guide',
    name: 'Buying guide',
    description:
      'What to look for before you buy: criteria, a checklist table and who each option suits.',
    apply: base =>
      withContent(
        base,
        { article_type: 'guide', tone: 'friendly', length: 'long', point_of_view: 'you' },
        {
          formatting: { ...base.formatting, tables: true, lists: true },
          structure: { ...base.structure, key_takeaways: true, faqs: true, conclusion: true },
        },
      ),
  },
  {
    key: 'starter-case-study',
    name: 'Case study',
    description:
      "A real customer story: the problem, what was done and the result, in the brand's words.",
    apply: base =>
      withContent(
        base,
        { article_type: 'case_study', tone: 'professional', length: 'medium', point_of_view: 'we' },
        {
          formatting: { ...base.formatting, quotes: true, lists: true, tables: false },
          structure: { ...base.structure, key_takeaways: true, faqs: false, conclusion: true },
        },
      ),
  },
  {
    key: 'starter-news',
    name: 'News & update',
    description:
      'A short announcement: a launch, offer or change, what it means and what to do next.',
    apply: base =>
      withContent(
        base,
        { article_type: 'news', tone: 'conversational', length: 'short', point_of_view: 'we' },
        {
          formatting: { ...base.formatting, tables: false },
          structure: { ...base.structure, key_takeaways: false, faqs: false, conclusion: true },
        },
      ),
  },
]

const SIGNALS: [RegExp, string][] = [
  [
    /\b(buying guide|before (you )?buy(ing)?|what to look for|how to (choose|pick)|worth (it|buying))\b/i,
    'starter-buying-guide',
  ],
  [/\b(case study|customer story|success story)\b/i, 'starter-case-study'],
  [/\b(announce\w*|launch\w*|new in|now available|update[sd]?)\b/i, 'starter-news'],
  [/\b(vs\.?|versus|compare|comparison|better than|or)\b/i, 'starter-comparison'],
  [/\b(best|top \d*|top|alternatives?|options)\b/i, 'starter-best-of'],
  [/\b(how to|how do|how can|steps?|guide to)\b/i, 'starter-how-to'],
]

/** The starter that fits the prompts' wording best, else an explainer. */
export function suggestStarter(prompts: string[]): string {
  const text = prompts.join(' \n ')
  return SIGNALS.find(([re]) => re.test(text))?.[1] ?? 'starter-explainer'
}

/** Fill the setup from the prompts: the writer must answer each one, biggest first. */
export function fillFromPrompts(settings: ArticleSettings, prompts: string[]): ArticleSettings {
  if (!prompts.length) return settings
  const asks = prompts.map(p => `- ${p}`).join('\n')
  const notes = `Answer each of these questions buyers ask AI assistants, directly and early:\n${asks}`
  return { ...settings, knowledge: { notes } }
}
