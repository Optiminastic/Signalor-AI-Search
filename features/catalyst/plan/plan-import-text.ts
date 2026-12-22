/**
 * Turns a plan written somewhere else - a ChatGPT or Claude answer, a Word document, a
 * spreadsheet - into draft deliverables. Lenient by design: tables are matched by
 * their headings, lists by their bullets, and a missing or unknown pillar or owner is
 * guessed from the title (and flagged so the preview can show it). Pure: no React.
 */
import {
  IMPORT_MAX_BYTES,
  IMPORT_MAX_ROWS,
  type ImportRow,
} from '@/features/catalyst/plan/plan-csv'
import { TITLE_MAX } from '@/features/catalyst/plan/plan-details'
import {
  OWNER_LABEL,
  PILLAR_LABEL,
  type Owner,
  type Pillar,
} from '@/features/catalyst/plan/plan-types'

/** A prompt to paste into ChatGPT or Claude so its answer imports cleanly. */
export const PLAN_PROMPT =
  'Write a 30-60-90 day SEO, AEO and GEO plan for my website as a markdown table with the columns ' +
  'Deliverable, Pillar and Owner. Pillar must be one of Technical, Content, Schema or Off-Page. ' +
  'Owner must be one of Agency, Client Dev or Client Content. One concrete deliverable per row, ' +
  'each title under 100 characters.'

/** A line of the source, split into cells (one cell for a list item). */
export interface SourceRow {
  line: number
  cells: string[]
}

export interface DraftRow extends ImportRow {
  /** True when the pillar came from the title, not the source. */
  pillarGuessed: boolean
  ownerGuessed: boolean
}

export interface DraftResult {
  rows: DraftRow[]
  skipped: { line: number; message: string }[]
}

const BULLET = /^\s*(?:[-*•▪◦+]|\d{1,3}[.)]|[a-z][.)])\s+(?:\[[ xX]\]\s+)?(.+)$/
const TABLE_RULE = /^[\s|:-]+$/

/** Strip markdown emphasis and wrapping punctuation; shorten an over-long line at its first clause. */
export function cleanTitle(raw: string): string {
  let title = raw
    .replace(/\*\*|__|`/g, '')
    .replace(/^\[[ xX]\]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.;,]$/, '')
  if (title.length > TITLE_MAX) title = title.split(/\s[—–-]\s|:\s/)[0] ?? title
  return title.length > TITLE_MAX ? `${title.slice(0, TITLE_MAX - 1).trimEnd()}…` : title
}

function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(c => c.trim())
}

/**
 * Split free text into rows: markdown tables become cell rows, bullets and numbered
 * items one-cell rows. When the text has neither, every plain line is an item
 * (headings and lines ending in ":" are skipped either way).
 */
export function textToRows(text: string): SourceRow[] {
  const lines = text.split(/\r?\n/)
  const structured: SourceRow[] = []
  const plain: SourceRow[] = []
  lines.forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#') || line.endsWith(':') || TABLE_RULE.test(line)) return
    if (line.startsWith('|')) structured.push({ line: i + 1, cells: tableCells(line) })
    else if (BULLET.test(line))
      structured.push({ line: i + 1, cells: [BULLET.exec(line)?.[1] ?? line] })
    else plain.push({ line: i + 1, cells: [line] })
  })
  return structured.length > 0 ? structured : plain
}

const PILLAR_WORDS: [Pillar, RegExp][] = [
  ['schema', /schema|json-?ld|structured data|markup|faqpage|sameas|rich (?:result|snippet)/i],
  [
    'technical',
    /robots|sitemap|canonical|page speed|site speed|core web vitals|crawl|index|redirect|llms\.txt|https|ssl|hreflang|\b404\b|render|\blcp\b|\bcls\b|technical|\btech\b|mobile/i,
  ],
  [
    'off_page',
    /off[- ]?page|backlink|link[- ]building|outreach|reddit|quora|\bpr\b|press|citation|guest post|directory|review site|wikipedia|mention|podcast|forum|listicle|\bg2\b|capterra|partnership/i,
  ],
]

/** Best guess at a deliverable's pillar from its words; content when nothing matches. */
export function guessPillar(text: string): Pillar {
  return PILLAR_WORDS.find(([, re]) => re.test(text))?.[0] ?? 'content'
}

/** Who usually does the work for a pillar. */
export function defaultOwner(pillar: Pillar): Owner {
  if (pillar === 'off_page') return 'agency'
  return pillar === 'content' ? 'client_content' : 'client_dev'
}

function matchLabel<T extends string>(raw: string, labels: Record<T, string>): T | null {
  const v = raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
  const keys = Object.keys(labels) as T[]
  return keys.find(k => k === v || labels[k].toLowerCase().replace(/[\s-]+/g, '_') === v) ?? null
}

function ownerFromWords(raw: string): Owner | null {
  if (/agency|\bus\b|\bwe\b|signalor/i.test(raw)) return 'agency'
  if (/dev|engineer|tech/i.test(raw)) return 'client_dev'
  if (/content|writer|marketing|copy|editor/i.test(raw)) return 'client_content'
  return null
}

interface Columns {
  title: number
  pillar: number
  owner: number
}

const HEADINGS: Record<keyof Columns, RegExp> = {
  title: /^(?:deliverable|title|task|action|item|name|what|activity|initiative)s?\b/i,
  pillar: /^(?:pillar|category|type|area|workstream|channel)s?\b/i,
  owner: /^(?:owner|responsible|who|assignee|assigned to)\b/i,
}

/** The columns a heading row names, or null when the row isn't a heading row. */
export function headingColumns(cells: string[]): Columns | null {
  const find = (key: keyof Columns): number =>
    cells.findIndex(c => HEADINGS[key].test(cleanTitle(c)))
  const title = find('title')
  return title < 0 ? null : { title, pillar: find('pillar'), owner: find('owner') }
}

const POSITIONAL: Columns = { title: 0, pillar: 1, owner: 2 }

function draft(cells: string[], cols: Columns): Omit<DraftRow, 'sharedAt'> {
  const title = cleanTitle(cells[cols.title] ?? '')
  const rawPillar = cells[cols.pillar] ?? ''
  const pillar = matchLabel(rawPillar, PILLAR_LABEL) ?? (rawPillar ? guessPillar(rawPillar) : null)
  const finalPillar = pillar ?? guessPillar(title)
  const rawOwner = cells[cols.owner] ?? ''
  const owner = matchLabel(rawOwner, OWNER_LABEL.agency) ?? ownerFromWords(rawOwner)
  return {
    title,
    pillar: finalPillar,
    owner: owner ?? defaultOwner(finalPillar),
    pillarGuessed: pillar === null,
    ownerGuessed: owner === null,
  }
}

function titleProblem(title: string, seen: Set<string>): string | null {
  if (title.length < 3) return 'no deliverable title'
  return seen.has(title.toLowerCase()) ? `already in the plan: "${title}"` : null
}

/**
 * Build draft deliverables from source rows. A heading row (Deliverable / Task, Pillar,
 * Owner...) sets the columns for the rows after it; otherwise columns are positional.
 * Titles already in the plan, or repeated, are skipped with their line.
 */
export function rowsToDrafts(source: SourceRow[], existing: string[] = []): DraftResult {
  const result: DraftResult = { rows: [], skipped: [] }
  const seen = new Set(existing.map(t => t.toLowerCase()))
  let cols = POSITIONAL
  for (const { line, cells } of source) {
    const heading = headingColumns(cells)
    if (heading) {
      cols = heading
      continue
    }
    const row = draft(cells, cells.length > 1 ? cols : POSITIONAL)
    const problem = titleProblem(row.title, seen)
    if (problem) result.skipped.push({ line, message: problem })
    else {
      seen.add(row.title.toLowerCase())
      result.rows.push({ ...row, sharedAt: null })
    }
  }
  if (result.rows.length > IMPORT_MAX_ROWS) {
    return {
      rows: [],
      skipped: [{ line: 0, message: `more than ${IMPORT_MAX_ROWS} deliverables` }],
    }
  }
  return result
}

/** Pasted text (or a Word document's text) straight to drafts. */
export function textToDrafts(text: string, existing: string[] = []): DraftResult {
  if (text.length > IMPORT_MAX_BYTES) {
    return { rows: [], skipped: [{ line: 0, message: 'text is larger than 1 MB' }] }
  }
  return rowsToDrafts(textToRows(text), existing)
}

/** Spreadsheet rows (Excel or CSV) to drafts; line numbers are the sheet's row numbers. */
export function gridToDrafts(grid: string[][], existing: string[] = []): DraftResult {
  return rowsToDrafts(
    grid.map((cells, i) => ({ line: i + 1, cells })),
    existing,
  )
}
