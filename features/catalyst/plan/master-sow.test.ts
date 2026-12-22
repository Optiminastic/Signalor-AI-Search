import { describe, expect, it } from 'vitest'

import {
  applyEdits,
  forecastActivityIds,
  pillarCounts,
  sheetCsv,
  sheetExcel,
  sheetTsv,
  SHEET_COLUMNS,
  toDeliverable,
  visibleActivities,
  type SowFilter,
} from '@/features/catalyst/plan/master-sow'
import { MASTER_SOW } from '@/features/catalyst/plan/master-sow-data'

const ALL: SowFilter = { pillar: 'all', week: null, includeLocal: true }
const find = (id: string) => {
  const a = MASTER_SOW.find(r => r.id === id)
  if (!a) throw new Error(`no ${id}`)
  return a
}

describe('Master SOW template', () => {
  it('has the 30 activities, unique ids, in the pillar counts of the template', () => {
    expect(MASTER_SOW).toHaveLength(30)
    expect(new Set(MASTER_SOW.map(a => a.id)).size).toBe(30)
    expect(pillarCounts(MASTER_SOW, true)).toEqual({
      all: 30,
      technical: 5,
      schema: 5,
      content: 8,
      off_page: 5,
      local: 4,
      analytics: 3,
    })
  })

  it('never uses an em dash', () => {
    expect(JSON.stringify(MASTER_SOW)).not.toContain('—')
  })

  it('drops the Local SEO pack when it is switched off', () => {
    expect(visibleActivities(MASTER_SOW, { ...ALL, includeLocal: false })).toHaveLength(26)
    expect(pillarCounts(MASTER_SOW, false).all).toBe(26)
  })

  it('filters by pillar and by sprint week, including multi-week activities', () => {
    expect(visibleActivities(MASTER_SOW, { ...ALL, pillar: 'schema' })).toHaveLength(5)
    const week4 = visibleActivities(MASTER_SOW, { ...ALL, week: 4 }).map(a => a.id)
    expect(week4).toEqual(expect.arrayContaining(['LOC-02', 'ANA-02', 'ANA-03']))
    expect(week4).not.toContain('TECH-01')
  })

  it('applies inline edits without touching the template', () => {
    const edited = applyEdits(MASTER_SOW, { 'TECH-05': { qty: '25 Pages / Mo' } })
    expect(edited.find(a => a.id === 'TECH-05')?.qty).toBe('25 Pages / Mo')
    expect(find('TECH-05').qty).toBe('10–15 Pages / Mo')
  })
})

describe('Master SOW exports', () => {
  const rows = [find('ANA-03'), find('OFF-02')]

  it('copies for Sheets as one tab-separated line per activity plus a header', () => {
    const lines = sheetTsv(rows).split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]?.split('\t')).toHaveLength(SHEET_COLUMNS.length)
    expect(lines[1]?.split('\t')[0]).toBe('ANA-03')
  })

  it('quotes CSV cells holding commas or quotes', () => {
    const csv = sheetCsv(rows)
    expect(csv).toContain('"Monthly Performance Report + Automated Next-Month SOW ""Way Forward""')
  })

  it('escapes the Excel workbook XML', () => {
    const doc = sheetExcel(rows, 'Master SOW')
    expect(doc).toContain('<Worksheet ss:Name="Master SOW">')
    expect(doc).toContain('&lt;5% exact-match anchor cap')
    expect(doc).not.toContain('<5%')
  })
})

describe('Add to Forecast', () => {
  it('maps the activity onto the forecast pillar and the party the work waits on', () => {
    expect(toDeliverable(find('TECH-01'))).toMatchObject({
      pillar: 'technical',
      owner: 'client_dev',
    })
    expect(toDeliverable(find('CON-01'))).toMatchObject({
      pillar: 'content',
      owner: 'client_content',
    })
    expect(toDeliverable(find('LOC-01'))).toMatchObject({ pillar: 'off_page', owner: 'agency' })
    expect(toDeliverable(find('ANA-01')).pillar).toBe('technical')
  })

  it('knows which activities are already on the forecast from their titles', () => {
    const ids = forecastActivityIds([toDeliverable(find('SCH-03')).title, 'Fix the hero image'])
    expect([...ids]).toEqual(['SCH-03'])
  })
})
