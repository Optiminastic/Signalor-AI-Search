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

/** The four setups every brand starts with; saved templates sit next to them. */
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
]

const SIGNALS: [RegExp, string][] = [
  [/\b(vs\.?|versus|compare|comparison|better than|or)\b/i, 'starter-comparison'],
  [/\b(best|top \d*|top|alternatives?|options)\b/i, 'starter-best-of'],
  [/\b(how to|how do|how can|steps?|guide to)\b/i, 'starter-how-to'],
]

/** The starter that fits the prompts' wording best: comparisons, best-of lists, how-tos, else an explainer. */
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
