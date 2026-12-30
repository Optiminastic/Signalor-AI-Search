import type { PricingAudience } from '@/features/site/components/pricing/audience-switch'

/*
 * What each plan includes, row by row, for the comparison table on /pricing.
 *
 * Every row is something the product really does. Which sections a Free account sees in full,
 * as a preview or not at all mirrors the backend table `SECTION_STATES` in
 * `apps/accounts/result_access.py`; change one and change the other. The numbers in "Plan
 * limits" repeat the plan cards in `plans.ts`, and a test keeps them equal.
 */

/** One table cell: a tick, a short value, a part-shown preview, a lock, or an empty dash. */
export type Cell =
  | { kind: 'yes' }
  | { kind: 'no' }
  | { kind: 'preview' }
  | { kind: 'locked' }
  | { kind: 'text'; text: string }

export interface FeatureRow {
  label: string
  /** One line saying what the row covers, shown as a tooltip. */
  hint?: string
  /** The cell for each plan, by plan id. */
  cells: Record<string, Cell>
}

export interface FeatureSection {
  title: string
  rows: FeatureRow[]
}

export const LADDER_PLAN_IDS = ['free', 'basic', 'plus', 'max'] as const
export const AGENCY_PLAN_IDS = ['agency-basic', 'agency-plus', 'agency-custom'] as const

const PAID_LADDER = ['basic', 'plus', 'max'] as const

const YES: Cell = { kind: 'yes' }
const NO: Cell = { kind: 'no' }
const PREVIEW: Cell = { kind: 'preview' }
const LOCKED: Cell = { kind: 'locked' }
const text = (value: string): Cell => ({ kind: 'text', text: value })

/** A ladder row: what Free gets, then the same cell on every paid plan. */
function paidRow(label: string, free: Cell, hint?: string): FeatureRow {
  const cells: Record<string, Cell> = { free }
  for (const id of PAID_LADDER) cells[id] = YES
  return { label, hint, cells }
}

/** A ladder row whose value differs on each plan. */
function valueRow(
  label: string,
  values: [string, string, string, string],
  hint?: string,
): FeatureRow {
  const cells: Record<string, Cell> = {}
  LADDER_PLAN_IDS.forEach((id, index) => {
    cells[id] = values[index] === '-' ? NO : text(values[index])
  })
  return { label, hint, cells }
}

/** An agency row: the same cell on all three agency plans. */
function agencyRow(label: string, cell: Cell = YES, hint?: string): FeatureRow {
  const cells: Record<string, Cell> = {}
  for (const id of AGENCY_PLAN_IDS) cells[id] = cell
  return { label, hint, cells }
}

const LADDER_LIMITS: FeatureSection = {
  title: 'Plan limits',
  rows: [
    valueRow('Brands', ['1', '1', '1', '1']),
    valueRow('Pages analysed', ['1', '5', '25', '1,000'], 'Pages of your site we read and score.'),
    valueRow(
      'Prompts tracked',
      ['-', '10', '20', '50'],
      'The questions we ask the AI engines about your market.',
    ),
    valueRow('Analysis frequency', ['Once', 'Every 2 weeks', 'Weekly', 'Daily']),
    valueRow(
      'Credits a month',
      ['-', '500', '3,000', '50,000'],
      'Spent on articles, backlinks and other paid actions.',
    ),
    valueRow(
      'AI engines tracked',
      ['All 6', 'All 6', 'All 6', 'All 6'],
      'ChatGPT, Claude, Gemini, Perplexity, Copilot and Google AI.',
    ),
  ],
}

const AGENCY_LIMITS: FeatureSection = {
  title: 'Plan limits',
  rows: [
    {
      label: 'Client brands',
      cells: {
        'agency-basic': text('3'),
        'agency-plus': text('5'),
        'agency-custom': text('As many as you need'),
      },
    },
    agencyRow('Client switcher', YES, 'Move between client brands from one workspace.'),
    agencyRow('Work email required', YES),
    agencyRow(
      'AI engines tracked',
      text('All 6'),
      'ChatGPT, Claude, Gemini, Perplexity, Copilot and Google AI.',
    ),
  ],
}

const VISIBILITY = (
  row: (label: string, free: Cell, hint?: string) => FeatureRow,
): FeatureSection => ({
  title: 'AI visibility',
  rows: [
    row('AI visibility score', YES, 'How often AI engines recommend you, in one number.'),
    row('GEO pillar scores', YES, 'How ready your site is for AI search, pillar by pillar.'),
    row('Rankings', YES, 'Where you stand against the brands the engines name.'),
    row(
      'Answers and citations',
      PREVIEW,
      'Each AI answer to your prompts, and the sources it cited.',
    ),
    row('Share of voice and trends', PREVIEW, 'Your share of AI answers over time.'),
    row(
      'Cited sources and pages',
      PREVIEW,
      'Which pages and domains the engines trust in your market.',
    ),
    row('AI mentions across the market', PREVIEW),
  ],
})

const COMPETITORS = (
  row: (label: string, free: Cell, hint?: string) => FeatureRow,
): FeatureSection => ({
  title: 'Competitors and actions',
  rows: [
    row('Competitor tracking', PREVIEW, 'See which rivals the engines recommend instead of you.'),
    row('Competitor site audit', PREVIEW),
    row('Prioritised actions', text('Top 3'), 'What to fix first, ranked by impact.'),
  ],
})

const GROWTH = (row: (label: string, free: Cell, hint?: string) => FeatureRow): FeatureSection => ({
  title: 'Grow your visibility',
  rows: [
    row('Backlinks', LOCKED, 'Your backlink profile, the marketplace and outreach.'),
    row(
      'Content studio',
      LOCKED,
      'Articles, the page enhancer, the content calendar and llms.txt.',
    ),
    row('Agent mode', LOCKED, 'Ask the agent for a plan and have it run the work.'),
  ],
})

const FIX_AND_REPORT = (
  row: (label: string, free: Cell, hint?: string) => FeatureRow,
): FeatureSection => ({
  title: 'Fix and report',
  rows: [
    row(
      'Auto-fix pull requests',
      LOCKED,
      'Fixes opened as pull requests on your GitHub repository.',
    ),
    row('Technical site audit', LOCKED, 'Sitemap, schema watch and crawler access checks.'),
    row('Reports and PDF export', LOCKED, 'Reports you can share with your team or client.'),
  ],
})

/** Free gets the cell given; every paid plan gets a tick. A text cell for Free is shown as is. */
const forLadder = (label: string, free: Cell, hint?: string): FeatureRow =>
  paidRow(label, free, hint)
/** An agency pays for every plan, so the Free cell is not used. */
const forAgency = (label: string, _free: Cell, hint?: string): FeatureRow =>
  agencyRow(label, YES, hint)

const LADDER_SECTIONS: FeatureSection[] = [
  LADDER_LIMITS,
  VISIBILITY(forLadder),
  COMPETITORS(forLadder),
  GROWTH(forLadder),
  FIX_AND_REPORT(forLadder),
]

const AGENCY_SECTIONS: FeatureSection[] = [
  AGENCY_LIMITS,
  VISIBILITY(forAgency),
  COMPETITORS(forAgency),
  GROWTH(forAgency),
  FIX_AND_REPORT(forAgency),
]

/** The comparison rows for an audience. Individuals and brands share the four-plan ladder. */
export function featureSectionsFor(audience: PricingAudience): FeatureSection[] {
  return audience === 'agency' ? AGENCY_SECTIONS : LADDER_SECTIONS
}
