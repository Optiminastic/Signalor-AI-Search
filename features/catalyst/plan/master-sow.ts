/**
 * Plan > Master SOW Sheet: the 30-activity SOW template, its filters, inline edits and
 * exports (Copy for Sheets, CSV, Excel). Pure: no React, no browser APIs.
 */
import { csvCell } from '@/features/catalyst/plan/plan-csv'
import type { Owner, Pillar } from '@/features/catalyst/plan/plan-types'
import type { NewDeliverable } from '@/stores/usePlanStore'

export type SowPillar = 'technical' | 'schema' | 'content' | 'off_page' | 'local' | 'analytics'

export interface SowActivity {
  id: string
  type: string
  pillar: SowPillar
  /** Which search surfaces it serves: "SEO + AEO + GEO". */
  scope: string
  activity: string
  /** No. of pages / monthly quantity (editable). */
  qty: string
  /** Recommended prep & share SLA (editable). */
  sla: string
  week: string
  /** Sprint weeks it runs in (1-4), for the week filter. */
  weeks: number[]
  phase: string
  owner: string
  cadence: string
  impactWindow: string
  verify: string
  /** Part of the Local SEO pack (only for brands with locations). */
  local: boolean
}

export type SowTier = 'starter' | 'growth' | 'enterprise'

export const SOW_TIERS: { value: SowTier; label: string }[] = [
  { value: 'starter', label: 'Starter (<50p)' },
  { value: 'growth', label: 'Growth (50–500p)' },
  { value: 'enterprise', label: 'Enterprise (500+p)' },
]

export const SOW_PILLAR_LABEL: Record<SowPillar, string> = {
  technical: 'Technical',
  schema: 'Schema',
  content: 'Content',
  off_page: 'Off-Page',
  local: 'Local SEO',
  analytics: 'Analytics & SOW',
}

export const SOW_WEEKS = [1, 2, 3, 4] as const

export interface SowFilter {
  pillar: SowPillar | 'all'
  /** null = all weeks. */
  week: number | null
  includeLocal: boolean
}

/** Editable cells per activity id. */
export type SowEdits = Record<string, Partial<Pick<SowActivity, 'qty' | 'sla'>>>

export const SOW_EDITABLE: ReadonlyArray<keyof SowEdits[string]> = ['qty', 'sla']

/** The template with the agency's inline edits applied. */
export function applyEdits(rows: readonly SowActivity[], edits: SowEdits): SowActivity[] {
  return rows.map(r => ({ ...r, ...edits[r.id] }))
}

/** The activities the pillar, week and Local SEO filters keep. */
export function visibleActivities(rows: readonly SowActivity[], filter: SowFilter): SowActivity[] {
  return rows.filter(
    r =>
      (filter.includeLocal || !r.local) &&
      (filter.pillar === 'all' || r.pillar === filter.pillar) &&
      (filter.week === null || r.weeks.includes(filter.week)),
  )
}

/** Activities per pillar (and in all) with or without the Local SEO pack. */
export function pillarCounts(
  rows: readonly SowActivity[],
  includeLocal: boolean,
): Record<SowPillar | 'all', number> {
  const kept = rows.filter(r => includeLocal || !r.local)
  const counts = { all: kept.length } as Record<SowPillar | 'all', number>
  for (const p of Object.keys(SOW_PILLAR_LABEL) as SowPillar[]) {
    counts[p] = kept.filter(r => r.pillar === p).length
  }
  return counts
}

/** The sheet's columns, in order, as exported. */
export const SHEET_COLUMNS: { label: string; value: (r: SowActivity) => string }[] = [
  { label: 'Task ID', value: r => r.id },
  { label: 'Type', value: r => r.type },
  { label: 'Pillar', value: r => SOW_PILLAR_LABEL[r.pillar] },
  { label: 'Scope', value: r => r.scope },
  { label: 'Deliverable / Activity', value: r => r.activity },
  { label: 'No. of Pages / Monthly Qty', value: r => r.qty },
  { label: 'Rec. Prep & Share SLA', value: r => r.sla },
  { label: 'Sprint Week', value: r => r.week },
  { label: 'Phase', value: r => r.phase },
  { label: 'Owner', value: r => r.owner },
  { label: 'Cadence', value: r => r.cadence },
  { label: 'Impact Window', value: r => r.impactWindow },
  { label: 'Auto-Verify', value: r => r.verify },
  { label: 'Applicability', value: r => (r.local ? 'Conditional: Local' : 'All Brands (Core)') },
]

const table = (rows: readonly SowActivity[]): string[][] => [
  SHEET_COLUMNS.map(c => c.label),
  ...rows.map(r => SHEET_COLUMNS.map(c => c.value(r))),
]

/** Tab-separated, ready to paste into Google Sheets or Excel. */
export function sheetTsv(rows: readonly SowActivity[]): string {
  return table(rows)
    .map(line => line.map(v => v.replace(/[\t\n]+/g, ' ')).join('\t'))
    .join('\n')
}

export function sheetCsv(rows: readonly SowActivity[]): string {
  return table(rows)
    .map(line => line.map(csvCell).join(','))
    .join('\n')
}

const xml = (v: string): string =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** An Excel workbook (SpreadsheetML 2003: opens in Excel and Google Sheets, no library). */
export function sheetExcel(rows: readonly SowActivity[], sheetName: string): string {
  const body = table(rows)
    .map(
      line =>
        `<Row>${line.map(v => `<Cell><Data ss:Type="String">${xml(v)}</Data></Cell>`).join('')}</Row>`,
    )
    .join('')
  return (
    '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?>' +
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ' +
    'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    `<Worksheet ss:Name="${xml(sheetName.slice(0, 31))}"><Table>${body}</Table></Worksheet></Workbook>`
  )
}

/** The forecast's pillars are the four delivery tracks; local work is off-page, analytics is technical. */
const FORECAST_PILLAR: Record<SowPillar, Pillar> = {
  technical: 'technical',
  schema: 'schema',
  content: 'content',
  off_page: 'off_page',
  local: 'off_page',
  analytics: 'technical',
}

/** Who the work waits on: the last party named ("Agency → Client Dev" waits on the developer). */
function ownerOf(owner: string): Owner {
  const last = owner.split('→').at(-1) ?? owner
  if (/client dev/i.test(last)) return 'client_dev'
  if (/client content/i.test(last)) return 'client_content'
  return 'agency'
}

/** An activity as a deliverable on the Smart Forecast. */
export function toDeliverable(a: SowActivity): NewDeliverable {
  return {
    title: `${a.id} · ${a.activity}`,
    pillar: FORECAST_PILLAR[a.pillar],
    owner: ownerOf(a.owner),
  }
}

const ACTIVITY_PREFIX = /^([A-Z]+-\d{2}) · /

/** Activity ids already on the forecast (added deliverables keep "TECH-01 · " in the title). */
export function forecastActivityIds(titles: readonly string[]): Set<string> {
  const ids = new Set<string>()
  for (const t of titles) {
    const id = ACTIVITY_PREFIX.exec(t)?.[1]
    if (id) ids.add(id)
  }
  return ids
}
