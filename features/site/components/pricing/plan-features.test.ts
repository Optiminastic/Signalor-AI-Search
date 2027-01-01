import { describe, expect, it } from 'vitest'

import {
  AGENCY_PLAN_IDS,
  BRAND_LADDER_PLAN_IDS,
  LADDER_PLAN_IDS,
  featureSectionsFor,
  type Cell,
  type FeatureSection,
} from '@/features/site/components/pricing/plan-features'
import { BRAND_PLANS, AGENCY_PLANS, PLANS } from '@/features/site/components/pricing/plans'

const rows = (sections: FeatureSection[]) => sections.flatMap(section => section.rows)
const cellFor = (sections: FeatureSection[], label: string, planId: string): Cell => {
  const row = rows(sections).find(candidate => candidate.label === label)
  if (!row) throw new Error(`no row named ${label}`)
  return row.cells[planId]
}

describe('featureSectionsFor', () => {
  it('uses the four-plan ladder for individuals and brands and the three agency plans for agencies', () => {
    expect(featureSectionsFor('individual')).toBe(featureSectionsFor('brand'))
    expect(LADDER_PLAN_IDS).toEqual(PLANS.map(plan => plan.id))
    expect(AGENCY_PLAN_IDS).toEqual(AGENCY_PLANS.map(plan => plan.id))
  })

  it('gives every row a cell for every plan it is shown against', () => {
    for (const [audience, ids] of [
      ['individual', LADDER_PLAN_IDS],
      ['brand', BRAND_LADDER_PLAN_IDS],
      ['agency', AGENCY_PLAN_IDS],
    ] as const) {
      for (const row of rows(featureSectionsFor(audience))) {
        for (const id of ids) expect(row.cells[id], `${row.label} / ${id}`).toBeDefined()
      }
    }
  })

  it('has no empty section and no repeated row label', () => {
    for (const audience of ['brand', 'agency'] as const) {
      const sections = featureSectionsFor(audience)
      for (const section of sections) expect(section.rows.length).toBeGreaterThan(0)
      const labels = rows(sections).map(row => row.label)
      expect(new Set(labels).size).toBe(labels.length)
    }
  })
})

describe('the plan limits agree with the plan cards', () => {
  const sections = featureSectionsFor('brand')
  const text = (label: string, id: string): string => {
    const cell = cellFor(sections, label, id)
    return cell.kind === 'text' ? cell.text : ''
  }
  const features = (id: string): string[] => PLANS.find(plan => plan.id === id)?.features ?? []

  it('a brand has its own Max column, matching the brand plan card', () => {
    expect(BRAND_LADDER_PLAN_IDS).toEqual(BRAND_PLANS.map(plan => plan.id))
    const card = BRAND_PLANS[3].features.join(' | ')
    expect(card).toContain(`${text('Pages analysed', 'brand-max')} pages analysed`)
    expect(card).toContain(`${text('Credits a month', 'brand-max')} credits a month`)
    expect(text('Pages analysed', 'max')).toBe('100')
    expect(text('Credits a month', 'max')).toBe('5,000')
  })

  it.each(['basic', 'plus', 'max'])('%s: pages, prompts and credits match', id => {
    const joined = features(id).join(' | ')
    expect(joined).toContain(`${text('Pages analysed', id)} pages analysed`.replace('Up to ', ''))
    expect(joined).toContain(`${text('Prompts tracked', id)} prompts to rank and track`)
    expect(joined).toContain(`${text('Credits a month', id)} credits a month`)
  })
})

describe('what a Free account gets', () => {
  const sections = featureSectionsFor('brand')

  it('sees the scores in full, a preview of the detail, and nothing of the paid tools', () => {
    expect(cellFor(sections, 'AI visibility score', 'free').kind).toBe('yes')
    expect(cellFor(sections, 'GEO pillar scores', 'free').kind).toBe('yes')
    expect(cellFor(sections, 'Competitor tracking', 'free').kind).toBe('preview')
    for (const label of [
      'Backlinks',
      'Content studio',
      'Agent mode',
      'Auto-fix pull requests',
      'Reports and PDF export',
    ]) {
      expect(cellFor(sections, label, 'free').kind, label).toBe('locked')
    }
  })

  it('has every paid plan include all of it', () => {
    for (const row of rows(sections).filter(candidate => candidate.cells.free.kind === 'locked')) {
      for (const id of ['basic', 'plus', 'max']) expect(row.cells[id].kind, row.label).toBe('yes')
    }
  })
})

describe('what an agency gets', () => {
  const sections = featureSectionsFor('agency')

  it('shows the brand counts and a work email requirement', () => {
    expect(cellFor(sections, 'Client brands', 'agency-basic')).toEqual({ kind: 'text', text: '3' })
    expect(cellFor(sections, 'Client brands', 'agency-plus')).toEqual({ kind: 'text', text: '5' })
    expect(cellFor(sections, 'Work email required', 'agency-custom').kind).toBe('yes')
  })

  it('includes every paid tool on every agency plan', () => {
    expect(cellFor(sections, 'Backlinks', 'agency-basic').kind).toBe('yes')
    expect(cellFor(sections, 'Agent mode', 'agency-custom').kind).toBe('yes')
  })
})
