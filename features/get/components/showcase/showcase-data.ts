/**
 * What the product showcase displays. The brand is the site's fictional example
 * (Northwind), and the window is labelled as example data: never a real customer.
 */
export type ShowcaseTabId = 'visibility' | 'agent' | 'prompts' | 'approvals'

export interface ShowcaseTab {
  id: ShowcaseTabId
  label: string
  /** The dashboard page the tab opens: the sidebar entry it lights, its title and what it shows. */
  menu: string
  page: string
  text: string
}

export const SHOWCASE_TABS: readonly [ShowcaseTab, ...ShowcaseTab[]] = [
  { id: 'visibility', label: 'AI visibility', menu: 'Overview', page: 'Overview', text: '' },
  {
    id: 'agent',
    label: 'Agent',
    menu: 'Actions',
    page: 'Agent',
    text: 'Ask anything about Northwind’s AI visibility',
  },
  {
    id: 'prompts',
    label: 'Prompt tracking',
    menu: 'Signals',
    page: 'Prompt Tracker',
    text: 'The questions buyers ask AI, and who gets named',
  },
  {
    id: 'approvals',
    label: 'Approvals',
    menu: 'Actions',
    page: 'Approvals',
    text: 'Fixes the Agent drafted, waiting for your yes',
  },
]

export interface BrandTrend {
  brand: string
  /** Share of AI answers naming the brand, one figure every two days for a month. */
  points: readonly number[]
  change: number
  ours?: boolean
}

export const BRAND_TRENDS: readonly BrandTrend[] = [
  {
    brand: 'Acme CRM',
    points: [73, 74, 72, 73, 75, 73, 72, 74, 73, 71, 72, 70, 71, 72, 70, 71],
    change: -2,
  },
  {
    brand: 'Northwind',
    points: [54, 53, 55, 54, 53, 55, 56, 55, 57, 56, 58, 60, 59, 61, 60, 62],
    change: 8,
    ours: true,
  },
  {
    brand: 'Globex',
    points: [47, 49, 48, 50, 48, 47, 49, 50, 48, 49, 47, 48, 50, 49, 47, 48],
    change: 1,
  },
  {
    brand: 'Initech',
    points: [38, 37, 39, 37, 36, 38, 37, 35, 36, 38, 36, 35, 37, 36, 34, 35],
    change: -3,
  },
  {
    brand: 'Contoso',
    points: [28, 27, 29, 28, 30, 29, 28, 27, 29, 30, 29, 28, 30, 29, 28, 29],
    change: 1,
  },
  {
    brand: 'Fabrikam',
    points: [26, 25, 26, 24, 25, 26, 25, 24, 23, 25, 24, 23, 24, 25, 23, 24],
    change: -2,
  },
]

export interface TrackedPrompt {
  question: string
  type: string
  /** Names of the engines whose answer names the brand. */
  namedBy: readonly string[]
}

export const TRACKED_PROMPTS: readonly TrackedPrompt[] = [
  {
    question: 'What is the best CRM for a small sales team?',
    type: 'Comparing',
    namedBy: ['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'Copilot', 'Google AI'],
  },
  {
    question: 'Which CRM is easiest to set up?',
    type: 'Comparing',
    namedBy: ['ChatGPT', 'Claude', 'Gemini', 'Perplexity', 'Google AI'],
  },
  {
    question: 'CRM with built-in email automation',
    type: 'Buying',
    namedBy: ['ChatGPT', 'Claude', 'Perplexity', 'Copilot'],
  },
  {
    question: 'How do I track leads without a spreadsheet?',
    type: 'Learning',
    namedBy: ['ChatGPT', 'Claude', 'Gemini'],
  },
  {
    question: 'Affordable CRM for startups',
    type: 'Buying',
    namedBy: ['Claude', 'Google AI'],
  },
  {
    question: 'Acme CRM alternatives',
    type: 'Comparing',
    namedBy: ['Perplexity'],
  },
]

export interface DraftedFix {
  title: string
  detail: string
  /** Where the change goes, with its logo. */
  target: string
  logo: string
}

export const DRAFTED_FIXES: readonly DraftedFix[] = [
  {
    title: 'Add business details to the About page',
    detail: 'Schema',
    target: 'WordPress',
    logo: '/logos/wordpress.svg',
  },
  {
    title: 'Answer “affordable CRM for startups” on Pricing',
    detail: 'Content',
    target: 'WordPress',
    logo: '/logos/wordpress.svg',
  },
  {
    title: 'Ask a CRM roundup to add Northwind',
    detail: 'Outreach email',
    target: 'Gmail',
    logo: '/logos/gmail.svg',
  },
]

export const SCHEMA_LINES: readonly string[] = [
  '{',
  '  "@type": "Organization",',
  '  "name": "Northwind",',
  '  "url": "https://northwind.com",',
  '  "description": "CRM for small sales teams"',
  '}',
]
