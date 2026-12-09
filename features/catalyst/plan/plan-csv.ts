/**
 * The Plan tab's CSV export and import. Pure: no React, no files.
 *
 * Import columns: title, pillar, owner, shared_at (optional, YYYY-MM-DD). Pillar and
 * owner accept the stored value ("off_page") or its label ("Off-Page").
 */
import { forecast, type Forecast, type PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import {
  OWNER_LABEL,
  PILLAR_LABEL,
  STATUS_LABEL,
  type Deliverable,
  type Owner,
  type Pillar,
  type PillarLags,
} from '@/features/catalyst/plan/plan-types'

export const IMPORT_MAX_ROWS = 500
export const IMPORT_MAX_BYTES = 1024 * 1024
const HEADER = [
  'title',
  'pillar',
  'owner',
  'status',
  'shared_at',
  'live_at',
  'live_is_estimate',
  'impact',
]

/** Quote a cell when it holds a comma, quote or newline; double inner quotes. */
function cell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** The same quoting for any CSV the dashboard writes. */
export const csvCell = cell

const day = (iso: string | null): string => (iso ? iso.slice(0, 10) : '')

function impactCell(d: Deliverable, f: Forecast): string {
  if (d.impactPoints !== null) return `${d.impactPoints} pts`
  return f.impact ? `${day(f.impact.from)} to ${day(f.impact.to)}` : ''
}

/** One row per deliverable, with actual or estimated dates. */
export function planCsv(
  deliverables: Deliverable[],
  lags: PillarLags,
  pickup?: PickupWindow,
): string {
  const rows = deliverables.map(d => {
    const f = forecast(d, lags, pickup)
    return [
      d.title,
      PILLAR_LABEL[d.pillar],
      OWNER_LABEL.agency[d.owner],
      STATUS_LABEL[d.status],
      day(d.sharedAt),
      day(f.live),
      f.live && f.liveIsEstimate ? 'yes' : 'no',
      impactCell(d, f),
    ]
  })
  return [HEADER, ...rows].map(r => r.map(cell).join(',')).join('\n')
}

/** Reads a quoted cell's text from just after its opening quote; `""` is an escaped quote. */
function readQuoted(text: string, start: number): { value: string; next: number } {
  let value = ''
  let i = start
  while (i < text.length && !(text[i] === '"' && text[i + 1] !== '"')) {
    value += text[i]
    i += text[i] === '"' ? 2 : 1
  }
  return { value, next: i + 1 }
}

const NEWLINE = '\n'
const RETURN = '\r'

const isBreak = (ch: string | undefined): boolean => ch === ',' || ch === NEWLINE || ch === RETURN

/** Reads one cell starting at `start`; returns its text and where the next one starts. */
function readCell(text: string, start: number): { value: string; next: number; endOfRow: boolean } {
  const quoted = text[start] === '"' ? readQuoted(text, start + 1) : { value: '', next: start }
  let { value } = quoted
  let i = quoted.next
  while (i < text.length && !isBreak(text[i])) {
    value += text[i]
    i++
  }
  const endOfRow = text[i] !== ','
  if (text[i] === RETURN && text[i + 1] === NEWLINE) i++
  return { value, next: i + 1, endOfRow }
}

/** Split CSV text into rows of cells, honouring quoted cells with commas or quotes. */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let i = 0
  while (i < text.length) {
    const { value, next, endOfRow } = readCell(text, i)
    row.push(value)
    if (endOfRow) {
      rows.push(row)
      row = []
    }
    i = next
  }
  // A trailing comma leaves the last row open with an empty final cell.
  if (row.length) rows.push([...row, ''])
  return rows.filter(r => r.some(c => c.trim() !== ''))
}

function matchKey<T extends string>(raw: string, labels: Record<T, string>): T | null {
  const v = raw.trim().toLowerCase()
  const keys = Object.keys(labels) as T[]
  return keys.find(k => k === v || labels[k].toLowerCase() === v) ?? null
}

export interface ImportRow {
  title: string
  pillar: Pillar
  owner: Owner
  sharedAt: string | null
}

export interface ImportResult {
  rows: ImportRow[]
  errors: { line: number; message: string }[]
}

function checkTitle(raw: string, seen: Set<string>): string | null {
  const title = raw.trim()
  if (title.length < 3) return 'title is missing or too short'
  return seen.has(title.toLowerCase()) ? `duplicate title "${title}"` : null
}

function parseShared(raw: string): string | null | undefined {
  const shared = raw.trim()
  if (!shared) return null
  if (Number.isNaN(Date.parse(shared))) return undefined
  return new Date(`${shared.slice(0, 10)}T00:00:00.000Z`).toISOString()
}

function parseRow(cells: string[], seen: Set<string>): ImportRow | string {
  const [rawTitle = '', rawPillar = '', rawOwner = '', rawShared = ''] = cells
  const titleError = checkTitle(rawTitle, seen)
  if (titleError) return titleError
  const pillar = matchKey(rawPillar, PILLAR_LABEL)
  if (!pillar) return `unknown pillar "${rawPillar.trim()}"`
  const owner = matchKey(rawOwner, OWNER_LABEL.agency)
  if (!owner) return `unknown owner "${rawOwner.trim()}"`
  const sharedAt = parseShared(rawShared)
  if (sharedAt === undefined) return `bad shared date "${rawShared.trim()}"`
  return { title: rawTitle.trim(), pillar, owner, sharedAt }
}

function tooBig(text: string, rows: number): string | null {
  if (text.length > IMPORT_MAX_BYTES) return 'file is larger than 1 MB'
  return rows > IMPORT_MAX_ROWS ? `more than ${IMPORT_MAX_ROWS} rows` : null
}

/**
 * Validate imported rows: valid ones come back ready to add, the rest as line-numbered
 * errors. `existing` titles count as duplicates. The header row is optional.
 */
export function parseImport(text: string, existing: string[] = []): ImportResult {
  const all = text.length > IMPORT_MAX_BYTES ? [] : parseCsvRows(text)
  const hasHeader = all[0]?.[0]?.trim().toLowerCase() === 'title'
  const body = hasHeader ? all.slice(1) : all
  const limit = tooBig(text, body.length)
  if (limit) return { rows: [], errors: [{ line: 0, message: limit }] }
  const seen = new Set(existing.map(t => t.toLowerCase()))
  const result: ImportResult = { rows: [], errors: [] }
  body.forEach((cells, i) => {
    const parsed = parseRow(cells, seen)
    if (typeof parsed === 'string') {
      result.errors.push({ line: i + (hasHeader ? 2 : 1), message: parsed })
      return
    }
    seen.add(parsed.title.toLowerCase())
    result.rows.push(parsed)
  })
  return result
}
