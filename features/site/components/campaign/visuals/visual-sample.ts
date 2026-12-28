/** Example rows for the landing pages' product visuals: the home page's fictional brand, never a customer. */

export interface PromptRow {
  question: string
  intent: string
  /** How many of the tracked engines name the brand, 0 to 100. */
  named: number
}

export const SAMPLE_PROMPTS: readonly PromptRow[] = [
  { question: 'Best CRM for sales teams', intent: 'Comparing', named: 83 },
  { question: 'CRM with email', intent: 'Comparing', named: 50 },
  { question: 'CRM for startups', intent: 'Buying', named: 33 },
  { question: 'How to track leads', intent: 'Learning', named: 17 },
]

export interface SourceRow {
  site: string
  /** Share of tracked answers that cite the site. */
  cited: number
  mentionsBrand: boolean
}

export const SAMPLE_SOURCES: readonly SourceRow[] = [
  { site: 'g2.com', cited: 58, mentionsBrand: true },
  { site: 'reddit.com', cited: 46, mentionsBrand: false },
  { site: 'northwind.com', cited: 29, mentionsBrand: true },
  { site: 'capterra.com', cited: 21, mentionsBrand: false },
]

export interface FixRow {
  title: string
  detail: string
}

export const SAMPLE_FIXES: readonly FixRow[] = [
  { title: 'Add business details to the About page', detail: 'Schema' },
  { title: 'Answer “CRM for startups” on the pricing page', detail: 'Content' },
]

export interface Stat {
  label: string
  value: string
  change: string
}

export const SAMPLE_STATS: readonly Stat[] = [
  { label: 'AI visibility', value: '62%', change: '+8' },
  { label: 'Answer share', value: '31%', change: '+5' },
  { label: 'Citations', value: '18%', change: '+2' },
]

export const SAMPLE_SITE = 'northwind.com'
