import { z } from 'zod'

import { csvCell } from '@/features/catalyst/components/tasks/detail/action-page-model'
import { pageTextSchema, type PageText } from '@/lib/api/fixes'

export const TEXT_FIELDS = ['title', 'description', 'heading', 'keywords'] as const
export type TextField = (typeof TEXT_FIELDS)[number]

/** Start of the finding's name, and the text that finding is about. */
const LEADS: [string, TextField][] = [
  ['title_', 'title'],
  ['description_', 'description'],
  ['h1_', 'heading'],
  ['keyword_', 'keywords'],
]

/** The text this action is about, or null when it is about something else. */
export function leadField(findingCode: string): TextField | null {
  const kind = findingCode.replace(/^sa:/, '')
  return LEADS.find(([start]) => kind.startsWith(start))?.[1] ?? null
}

/** The action's own text first, then the others. */
export function fieldOrder(lead: TextField): TextField[] {
  return [lead, ...TEXT_FIELDS.filter(field => field !== lead)]
}

/** What the analysis read on each page; older analyses have none. */
const crawledSchema = z.object({
  field: z.enum(['title', 'description', 'status']),
  values: z.array(z.object({ url: z.string(), value: z.string().default('') })).min(1),
})
const savedSchema = z.object({ page_texts: z.record(z.string(), pageTextSchema) })

export type PageTexts = Record<string, PageText>

/** The texts written for this action before, by page address. */
export function savedTexts(evidence: unknown): PageTexts {
  const parsed = savedSchema.safeParse(evidence)
  return parsed.success ? parsed.data.page_texts : {}
}

/** The titles or descriptions the analysis read, shown until the pages are read again. */
export function crawledTexts(evidence: unknown): PageTexts {
  const parsed = crawledSchema.safeParse(evidence)
  if (!parsed.success || parsed.data.field === 'status') return {}
  const { field, values } = parsed.data
  const uses = (text: string): number => values.filter(v => v.value === text).length
  const stateOf = (text: string): string => {
    if (!text) return 'missing'
    return uses(text) > 1 ? 'shared' : ''
  }
  return Object.fromEntries(
    values.map(v => [
      v.url,
      { now: { [field]: v.value }, state: { [field]: stateOf(v.value) }, new: {} },
    ]),
  )
}

/** The error each page answers with, for findings about broken pages. */
export function pageStatuses(evidence: unknown): Record<string, string> {
  const parsed = crawledSchema.safeParse(evidence)
  if (!parsed.success || parsed.data.field !== 'status') return {}
  return Object.fromEntries(parsed.data.values.map(v => [v.url, v.value]))
}

interface Wording {
  tab: string
  one: string
  /** The length to aim for, in characters. */
  min: number
  max: number
}

export const WORDING: Record<TextField, Wording> = {
  title: { tab: 'Title', one: 'title', min: 45, max: 60 },
  description: { tab: 'Description', one: 'description', min: 120, max: 160 },
  heading: { tab: 'Main heading', one: 'main heading', min: 20, max: 70 },
  keywords: { tab: 'Keywords', one: 'keywords', min: 3, max: 5 },
}

export type Fit = 'short' | 'good' | 'long'
const FIT_WORD: Record<Fit, string> = { short: 'Short', good: 'Optimal', long: 'Too long' }

function sizeOf(field: TextField, text: string): number {
  if (field !== 'keywords') return [...text.trim()].length
  return text.split(',').filter(word => word.trim()).length
}

/** "48/60 chars · Optimal": how a text's length compares with what search results show. */
export function fitOf(field: TextField, text: string): { fit: Fit; label: string } {
  const { min, max } = WORDING[field]
  const size = sizeOf(field, text)
  const long = size > max ? 'long' : 'good'
  const fit: Fit = size < min ? 'short' : long
  const unit = field === 'keywords' ? 'keywords' : 'chars'
  return { fit, label: `${size}/${max} ${unit} · ${FIT_WORD[fit]}` }
}

const STATE_TAG: Record<string, string> = {
  missing: 'Missing',
  shared: 'Shared',
  short: 'Too short',
  long: 'Too long',
  good: 'Good as it is',
}

export interface CurrentTextInfo {
  field: TextField
  text: string | undefined
  /** missing, short, long, shared, good or unread. */
  state: string | undefined
  /** True for the text the action is about. */
  isLead: boolean
}

/** "65 chars · Too long": a page's current text in one tag, or '' with nothing to say. */
export function stateTag({ field, text, state, isLead }: CurrentTextInfo): string {
  const size = text && field !== 'keywords' ? `${[...text].length} chars` : ''
  // The analysis found a problem with this one, so a length check alone can't call it good.
  const word = isLead && state === 'good' ? '' : (STATE_TAG[state ?? ''] ?? '')
  return [size, word].filter(Boolean).join(' · ')
}

/** The text to use for a page: the new one, or its own when that is good already. */
export function textToUse(page: PageText | undefined, field: TextField): string | undefined {
  if (!page) return undefined
  return page.new[field] ?? (page.state[field] === 'good' ? page.now[field] : undefined)
}

/** How many pages need a different text. */
export function toChange(pages: readonly string[], texts: PageTexts, field: TextField): number {
  return pages.filter(url => texts[url]?.new[field] !== undefined).length
}

const PAGE_TYPES: [RegExp, string][] = [
  [/^\/?$/, 'Home page'],
  [/\/(blogs?|articles?|news|insights|posts?|changelog|guides?)(\/|$)/, 'Article'],
  [/\/(services?|solutions?)(\/|$)/, 'Service page'],
  [/\/(products?|shop|store|p)(\/|$)/, 'Product page'],
  [/\/(collections?|categor(y|ies))(\/|$)/, 'Category page'],
  [/\/(customers?|case-stud(y|ies)|portfolio|work)(\/|$)/, 'Customer story'],
  [/\/(docs?|help|support|faqs?)(\/|$)/, 'Help page'],
  [/\/pricing(\/|$)/, 'Pricing page'],
  [/\/about(-us)?(\/|$)/, 'About page'],
  [/\/contact(-us)?(\/|$)/, 'Contact page'],
]

/** "Service page" for /services/ads: what the address says the page is. */
export function pageType(path: string): string {
  const clean = (path.split('?')[0] ?? '').toLowerCase()
  return PAGE_TYPES.find(([pattern]) => pattern.test(clean))?.[1] ?? 'Page'
}

/** The selected pages with every old and new text, for whoever updates the site. */
export function textsCsv(pages: readonly string[], texts: PageTexts): string {
  const head = ['Page URL', ...TEXT_FIELDS.flatMap(f => [`Current ${f}`, `New ${f}`])]
  const rows = pages.map(url => {
    const page = texts[url]
    return [url, ...TEXT_FIELDS.flatMap(f => [page?.now[f] ?? '', page?.new[f] ?? ''])]
  })
  return [head, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n')
}
