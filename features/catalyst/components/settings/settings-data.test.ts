import { describe, expect, it } from 'vitest'

import type { AccountBrand, UsageDetail } from '@/lib/api/account-settings'
import type { CreditEntry } from '@/lib/api/credits'
import type { Invoice, Subscription, Usage } from '@/lib/api/payments'
import type { Profile } from '@/lib/api/profile'

import { browserName, isPhone } from './account/browser-name'
import { initialEdits, initialsOf, photoProblem, profileProblem } from './account/profile-form'
import { teamRows } from './account/team-rows'
import { invoiceSummary } from './billing/invoice-totals'
import { planIncludes } from './billing/plan-includes'
import { changeWords, nextAnalysis } from './brands/brand-words'
import { balanceLine } from './credits/balance-line'
import { creditSource, creditStory } from './credits/credit-source'
import { nextDate, planPrice, planStatus } from './shared/plan-words'
import { countOf, inDays } from './shared/settings-dates'
import { dailyAnswers } from './usage/daily-answers'
import { niceMax } from './usage/daily-chart'
import { usageMeters, type Meter } from './usage/usage-meters'

const NOW = new Date('2026-12-27T09:00:00Z')

const sub = (over: Partial<Subscription> = {}): Subscription => ({
  is_active: true,
  status: 'active',
  current_period_end: '2027-01-05T10:00:00Z',
  currency: 'inr',
  plan: 'agency',
  plan_label: 'Agency',
  limits: { label: 'Agency', price_gbp: 149, max_projects: 5, max_prompts: 150, engines: [] },
  ...over,
})
const invoice = (over: Partial<Invoice> = {}): Invoice => ({
  payment_id: 'pay_1',
  created_at: '2026-12-05T10:00:00Z',
  amount: 14999,
  currency: 'inr',
  status: 'succeeded',
  ...over,
})
const brand = (over: Partial<AccountBrand> = {}): AccountBrand => ({
  id: 1,
  slug: 'acme',
  name: 'Acme',
  domain: 'acme.example',
  visibility: 40,
  visibility_change: 2,
  visibility_trend: [],
  prompts: 10,
  analyses: 3,
  analyses_limit: 8,
  autofixes: 0,
  autofixes_limit: 30,
  last_analysis_at: null,
  next_analysis_at: null,
  frequency: 'weekly',
  apps: [],
  profile_status: '',
  ...over,
})
const usage = (over: Partial<Usage['limits']> = {}): Usage => ({
  plan: 'agency',
  account_type: 'agency',
  window_days: 30,
  limits: {
    max_projects: 5,
    max_prompts: 150,
    engines: ['a', 'b', 'c', 'd'],
    max_analyses_per_month: 8,
    max_autofixes_per_month: 30,
    max_autofixes_per_day: 0,
    max_autofix_regens: 0,
    monthly_credits: 0,
    ...over,
  },
  usage: {
    projects: 2,
    prompts: 30,
    runs_this_month: 0,
    analyses_30d: 9,
    autofixes_30d: 0,
    autofixes_today: 0,
  },
  ai_allowance: { uncapped: false, used_pct: 42.4 },
  at_limit: { projects: false, prompts: false },
})
const credit = (over: Partial<CreditEntry> = {}): CreditEntry => ({
  id: 1,
  kind: 'plan_grant',
  kind_label: 'Plan credits',
  delta: 200,
  balance_after: 200,
  note: '',
  created_at: '2026-11-27T09:00:00Z',
  payment_id: '',
  ...over,
})

describe('plan words', () => {
  it('shows what was really charged, else the list price', () => {
    expect(planPrice(sub(), [invoice({ status: 'failed' }), invoice()])).toBe('₹14,999 / month')
    expect(planPrice(sub(), [])).toBe('£149 / month')
    expect(planPrice(sub({ is_free_grant: true }), [])).toBe('Free')
  })

  it('says what happens next for each kind of plan', () => {
    expect(nextDate(sub(), NOW)).toEqual({
      label: 'Next payment',
      value: 'Jan 5, 2027, in 9 days',
    })
    expect(nextDate(sub({ cancel_at_period_end: true }), NOW).label).toBe('Access ends')
    expect(nextDate(sub({ status: 'trialing' }), NOW).label).toBe('First payment')
    expect(nextDate(sub({ is_active: false }), NOW).value).toBe('None')
    expect(nextDate(sub({ status: 'trialing', is_free_grant: true }), NOW).label).toBe(
      'Free access ends',
    )
  })

  it('names the status', () => {
    expect(planStatus(sub({ cancel_at_period_end: true })).text).toBe('Cancelled')
    expect(planStatus(sub({ is_active: false, status: 'none' })).text).toBe('No plan')
    expect(planStatus(sub({ status: 'trialing', is_free_grant: true })).text).toBe('Free access')
    expect(planStatus(sub({ is_active: false, is_free_grant: true })).text).not.toBe('Free access')
  })

  it('counts and dates in words', () => {
    expect([countOf(1, 'brand'), countOf(3, 'brand')]).toEqual(['1 brand', '3 brands'])
    expect(inDays(NOW.toISOString(), NOW)).toBe('today')
    expect(inDays('2026-12-28T09:00:00Z', NOW)).toBe('tomorrow')
  })
})

describe('usage meters', () => {
  const byLabel = (u: Usage, b: AccountBrand[]): Record<string, Meter> =>
    Object.fromEntries(usageMeters(u, b).map(m => [m.label, m]))

  it('measures per-brand caps against the busiest brand, not the sum', () => {
    const m = byLabel(usage(), [brand(), brand({ id: 2, name: 'Bolt', analyses: 6 })])
    expect(m.Analyses).toMatchObject({ value: '9', percent: 75 })
    expect(m.Analyses?.note).toBe('Most: Bolt, 6 of 8 in 30 days')
    expect(m['Tracked prompts']).toMatchObject({ value: '30', of: 'of 150', percent: 20 })
    expect(m['AI allowance']?.value).toBe('42%')
  })

  it('draws no bar when there is no limit', () => {
    const m = byLabel(usage({ max_projects: 0, max_analyses_per_month: 0 }), [brand()])
    expect([m.Brands?.percent, m.Analyses?.percent]).toEqual([null, null])
  })

  it('lists credits only for plans that give them', () => {
    const labels = (u: Usage): string[] => planIncludes(u).map(r => r.label)
    expect(labels(usage())).not.toContain('Backlink credits')
    expect(labels(usage({ monthly_credits: 200 }))).toContain('Backlink credits')
  })
})

describe('daily answers', () => {
  const detail = (brands: number): UsageDetail => ({
    window_days: 30,
    start: '2026-12-01',
    end: '2026-12-03',
    brands: Array.from({ length: brands }, (_, i) => ({
      id: i + 1,
      name: `B${i + 1}`,
      slug: `b${i + 1}`,
      domain: '',
    })),
    daily: Array.from({ length: brands }, (_, i) => ({
      date: '2026-12-02',
      brand_id: i + 1,
      answers: 10 + i,
    })),
    runs: [],
  })

  it('keeps empty days and adds up to the total', () => {
    const chart = dailyAnswers(detail(2))
    expect(chart.bars.map(b => b.total)).toEqual([0, 21, 0])
    expect([chart.total, chart.max]).toEqual([21, 40])
  })

  it('groups the quietest brands once there are more than five', () => {
    const chart = dailyAnswers(detail(7))
    expect(chart.series.map(s => s.name)).toEqual(['B4', 'B5', 'B6', 'B7', 'Other brands'])
    expect(chart.bars[1]?.total).toBe(chart.total)
  })

  it('rounds the scale up', () => {
    expect([0, 11, 163, 1000].map(niceMax)).toEqual([10, 20, 200, 1000])
  })
})

describe('credits', () => {
  it('steps at each change and ends at the balance now', () => {
    const spent = { id: 2, delta: -100, balance_after: 100, created_at: '2026-12-12T09:00:00Z' }
    const line = balanceLine([credit(spent), credit()], NOW)
    expect(line).toMatchObject({ path: 'M0 0H50V50H100', max: 200, endY: 50 })
    expect(balanceLine([])).toBeNull()
  })

  it('links a change to its order or invoice', () => {
    const order = {
      id: 118,
      domain: 'garden.example',
      status: 'Delivered',
      brand_name: 'Acme',
      brand_slug: 'acme',
    }
    expect(creditSource(credit({ order }))?.href).toBe(
      '/dashboard/acme/backlinks?tab=marketplace&view=orders',
    )
    expect(creditStory(credit({ order }))).toBe('Order #118 for Acme, garden.example. Delivered')
    expect(creditSource(credit({ payment_id: 'pay_1' }))?.href).toBe(
      '/settings/billing?payment=pay_1',
    )
    expect(creditSource(credit({ note: 'Welcome' }))).toBeNull()
  })
})

describe('invoices', () => {
  it('adds up paid invoices, each currency on its own', () => {
    const usd = invoice({ amount: 20, currency: 'usd' })
    expect(invoiceSummary([invoice(), usd, invoice({ status: 'failed' })])).toBe(
      '2 payments, ₹14,999 + $20 in total',
    )
    expect(invoiceSummary([])).toBe('No payments yet')
  })
})

describe('brands', () => {
  it('words the change and the next analysis', () => {
    expect([changeWords(6), changeWords(-1.5), changeWords(null)]).toEqual([
      '+6 pts in 30 days',
      '−1.5 pts in 30 days',
      '',
    ])
    expect(nextAnalysis(brand(), NOW)).toBe('Paused')
    const due = brand({ next_analysis_at: '2026-12-20T09:00:00Z' })
    expect(nextAnalysis(due, NOW)).toBe('Due now, weekly')
  })
})

describe('account', () => {
  const profile: Profile = {
    email: 'tara@acme.example',
    first_name: '',
    last_name: '',
    photo_url: null,
    photo_upload_available: true,
    account_type: 'agency',
    agency_name: '',
    role: '',
    member_since: null,
  }

  it('fills an unsaved name from the sign-in name', () => {
    const edits = initialEdits(profile, 'Tara Mae Shah')
    expect([edits.first_name, edits.last_name]).toEqual(['Tara', 'Mae Shah'])
    expect(initialEdits({ ...profile, first_name: 'T' }, 'Tara Shah').last_name).toBe('')
  })

  it('checks the form and the photo before sending', () => {
    const edits = initialEdits(profile, 'Tara')
    expect(profileProblem(edits)).toBe('')
    expect(profileProblem({ ...edits, first_name: ' ' })).toContain('first name')
    expect(photoProblem({ type: 'image/png', size: 1000 })).toBe('')
    expect(photoProblem({ type: 'application/pdf', size: 1000 })).not.toBe('')
    expect(photoProblem({ type: 'image/png', size: 3_000_000 })).toContain('2 MB')
    expect([initialsOf('Tara Shah'), initialsOf('')]).toEqual(['TS', '?'])
  })

  it('names browsers from their user agent', () => {
    const edge = 'Mozilla/5.0 (Windows NT 10.0) Chrome/143.0 Safari/537.36 Edg/143.0'
    const phone = 'Mozilla/5.0 (Linux; Android 15) Chrome/143.0 Mobile Safari/537.36'
    expect([browserName(edge), browserName(phone), browserName('')]).toEqual([
      'Edge on Windows',
      'Chrome on Android',
      'Unknown browser',
    ])
    expect([isPhone(edge), isPhone(phone)]).toEqual([false, true])
  })

  it('lists the owner first and marks invites', () => {
    const rows = teamRows('a@acme.example', [
      { id: 7, member_email: 'b@acme.example', role: 'member', status: 'invited' },
    ])
    expect(rows.map(r => [r.access, r.pending])).toEqual([
      ['Owner', false],
      ['Member', true],
    ])
  })
})
