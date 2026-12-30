/** Made-up work for the four "how it works" scenes, about the fictional brand Northwind. */
export const SITE = { address: 'northwind.com', read: '48 pages read' }

export const MARKET: readonly { label: string; value: string }[] = [
  { label: 'You sell', value: 'CRM software' },
  { label: 'Buyers', value: 'Startups, 5 to 50 people' },
  { label: 'Rivals', value: 'Acme CRM, Pipeline Co' },
]

export const QUESTIONS: readonly string[] = [
  'Best CRM for a startup?',
  'Which CRM is easiest to set up?',
  'What does a CRM cost for 10 people?',
  'Is there a good alternative to Acme CRM?',
]

export const QUESTIONS_MORE = 'and 46 more'

/** Engines that name the brand for each question, in the order the page lists engines. */
export const NAMED: readonly { question: string; engines: readonly string[] }[] = [
  {
    question: 'Best CRM for a startup?',
    engines: ['ChatGPT', 'Claude', 'Perplexity', 'Google AI'],
  },
  { question: 'Which CRM is easiest to set up?', engines: ['Claude', 'Gemini'] },
  { question: 'What does a CRM cost for 10 people?', engines: [] },
  { question: 'Is there a good alternative to Acme CRM?', engines: ['ChatGPT', 'Perplexity'] },
]

export const REQUEST = 'Get us named when buyers ask what a CRM costs.'

export const TEAM: readonly { name: string; mark: string; task: string }[] = [
  { name: 'Tracker', mark: '#.####.#.', task: 'Finds the pages AI quotes on price' },
  { name: 'Writer', mark: '##.#.#.##', task: 'Drafts the answer your site is missing' },
  { name: 'Reporter', mark: '#.##.####', task: 'Asks the engines again next week' },
]

export const PLAN: readonly { title: string; when: string }[] = [
  { title: 'Pricing answer drafted', when: 'Today' },
  { title: 'Email to the author drafted', when: 'Today' },
  { title: 'Engines asked again', when: 'In 7 days' },
]

/** Engines naming the brand for the pricing question before and after the fix. */
export const NEXT_CHECK = {
  before: [] as readonly string[],
  after: ['ChatGPT', 'Claude', 'Perplexity', 'Google AI'] as readonly string[],
}
