import { describe, expect, it } from 'vitest'

import {
  cardsToShow,
  cardToolKeys,
  dashboardHref,
  MAX_CARDS,
  tileChange,
  tileValue,
} from '@/features/catalyst/components/agent-page/dashboard-cards'
import { dashboardCardSchema, type DashboardCard } from '@/lib/api/agent-mode-cards'

function metrics(area: string, value = 1): DashboardCard {
  return {
    kind: 'metrics',
    area,
    title: area,
    page: area,
    tiles: [{ label: 'x', value, unit: '', change: null }],
  }
}

describe('cardsToShow', () => {
  it('keeps one card per area, the latest read', () => {
    const shown = cardsToShow([metrics('prompts', 1), metrics('visibility'), metrics('prompts', 2)])
    expect(shown.map(c => c.area)).toEqual(['prompts', 'visibility'])
    expect(shown[0]?.kind === 'metrics' && shown[0].tiles[0]?.value).toBe(2)
  })

  it('never shows more than the cap', () => {
    const many = ['a', 'b', 'c', 'd', 'e'].map(area => metrics(area))
    expect(cardsToShow(many)).toHaveLength(MAX_CARDS)
    expect(cardToolKeys(many)[0]).toBe('read_dashboard:a')
  })
})

describe('dashboardHref', () => {
  it('links to a page and to one prompt', () => {
    expect(dashboardHref('acme', 'backlinks')).toBe('/dashboard/acme/backlinks')
    expect(dashboardHref('acme', 'prompt-tracker?prompt=42')).toBe(
      '/dashboard/acme/prompt-tracker?prompt=42',
    )
    expect(dashboardHref('acme', '')).toBe('/dashboard/acme')
  })

  it('refuses anything that is not a plain dashboard path', () => {
    for (const path of ['https://evil.example', '//evil.example', '../admin', 'a/b', 'x?y=z']) {
      expect(dashboardHref('acme', path)).toBeNull()
    }
    expect(dashboardHref('acme', undefined)).toBeNull()
  })
})

describe('tiles', () => {
  it('formats the value with its unit', () => {
    expect(tileValue({ label: '', value: 34.52, unit: '%', change: null })).toBe('34.5%')
    expect(tileValue({ label: '', value: 1240, unit: '', change: null })).toBe('1,240')
    expect(tileValue({ label: '', value: 48, unit: '/100', change: null })).toBe('48/100')
  })

  it('shows a change only when there is one', () => {
    expect(tileChange({ label: '', value: 1, unit: '', change: 4.25 })).toEqual({
      text: '+4.3',
      positive: true,
    })
    expect(tileChange({ label: '', value: 1, unit: '', change: -1.5 })?.positive).toBe(false)
    expect(tileChange({ label: '', value: 1, unit: '', change: 0 })).toBeNull()
    expect(tileChange({ label: '', value: 1, unit: '', change: null })).toBeNull()
  })
})

describe('dashboardCardSchema', () => {
  it('accepts both card shapes', () => {
    const list = { kind: 'list', area: 'prompts', title: 'Prompt Tracker', page: 'prompt-tracker' }
    expect(dashboardCardSchema.safeParse({ ...list, rows: [{ title: 'q', pct: 0 }] }).success).toBe(
      true,
    )
    expect(dashboardCardSchema.safeParse(metrics('visibility')).success).toBe(true)
  })

  it('rejects an unknown shape or an empty card', () => {
    expect(dashboardCardSchema.safeParse({ kind: 'chart', area: 'x', title: 'x' }).success).toBe(
      false,
    )
    const empty = { kind: 'list', area: 'x', title: 'x', page: '', rows: [] }
    expect(dashboardCardSchema.safeParse(empty).success).toBe(false)
  })
})
