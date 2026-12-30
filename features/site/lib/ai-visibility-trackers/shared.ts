import type { TrackerCard, TrackerCta } from './types'

export const FREE_SCORE: TrackerCta = { label: 'Get my free score', href: '/tools/url-analyzer' }
export const DEMO: TrackerCta = { label: 'Book a demo', href: '/contact-sales' }

export const PROMPT_STEPS = (engine: string, how: string): TrackerCard[] => [
  {
    title: 'Add your prompts',
    body: 'Enter the questions your buyers ask, or start from the prompts we suggest for your site.',
  },
  { title: 'Read the answers', body: `signalor.ai ${how} ${engine}.` },
  {
    title: 'Fix the gaps',
    body: 'Get prioritised fixes, approve the drafts and compare the next run with the last.',
  },
]
