/** The approvals board: made-up work for the site's fictional brand, Northwind. */
export interface RunningJob {
  agent: string
  /** The agent's pixel face, see PixelMark */
  mark: string
  doing: string
  done: number
  total: number
  unit: string
}

export const RUNNING: readonly RunningJob[] = [
  {
    agent: 'Tracker',
    mark: '#.####.#.',
    doing: 'Asking Gemini your buyers’ questions',
    done: 34,
    total: 50,
    unit: 'prompts',
  },
  {
    agent: 'Writer',
    mark: '##.#.#.##',
    doing: 'Drafting an FAQ for the Features page',
    done: 3,
    total: 6,
    unit: 'answers',
  },
  {
    agent: 'Reporter',
    mark: '#.##.####',
    doing: 'Comparing this week with the last',
    done: 5,
    total: 6,
    unit: 'engines',
  },
]

export interface PendingItem {
  title: string
  /** Where it goes once approved */
  place: string
  logo: string
  /** The words that would be published or sent */
  draft: string
  why: string
  /** The line it leaves in Done */
  approved: string
}

export const PENDING: readonly [PendingItem, ...PendingItem[]] = [
  {
    title: 'Publish this answer',
    place: 'WordPress, Pricing page',
    logo: '/logos/wordpress.svg',
    draft:
      'Northwind is a CRM for startups of 5 to 50 people. Plans start at $29 a seat each month, and the first 14 days are free.',
    why: 'ChatGPT could not find your price, so it quoted Acme CRM.',
    approved: 'Pricing answer published',
  },
  {
    title: 'Send this email',
    place: 'Gmail, to the roundup author',
    logo: '/logos/gmail.svg',
    draft:
      'Hi Sam, your CRM roundup is the page AI quotes most. Northwind fits the startup section. Shall I send you the details?',
    why: 'Three engines cite this roundup, and it leaves you out.',
    approved: 'Email to the author sent',
  },
  {
    title: 'Add these business details',
    place: 'WordPress, About page',
    logo: '/logos/wordpress.svg',
    draft: 'Founded in 2019 in Leeds. A team of 24, serving 1,800 startups in 30 countries.',
    why: 'Gemini was unsure Northwind is a real company.',
    approved: 'Business details added',
  },
]

export interface FinishedJob {
  title: string
  detail: string
  logo: string
}

/** Work that needed nobody's help. */
export const FINISHED: readonly FinishedJob[] = [
  { title: '“Best CRM” checked', detail: 'Named second of five', logo: '/logos/chatgpt.svg' },
  {
    title: 'New source found',
    detail: 'A roundup that leaves you out',
    logo: '/logos/perplexity.svg',
  },
  { title: 'Clicks imported', detail: 'Last 28 days', logo: '/logos/search-console.svg' },
]
