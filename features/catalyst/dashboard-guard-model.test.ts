import { describe, expect, it } from 'vitest'

import { guardTarget, isDemoAccount, needsOnboarding } from './dashboard-guard-model'

const brand = { id: 1, name: 'Fiverr', slug: 'fiverr', url: 'https://www.fiverr.com' }

function project(overrides: Record<string, unknown> = {}) {
  return {
    email: 'someone@example.com',
    orgsResolved: true,
    runsResolved: true,
    projects: [brand],
    activeOrg: brand,
    run: undefined,
    ...overrides,
  } as never
}

describe('needsOnboarding', () => {
  it('sends a lone brand that never launched an analysis back to onboarding', () => {
    expect(needsOnboarding(project(), false)).toBe(true)
  })

  it('sends someone with no brand at all to onboarding, demo account included', () => {
    expect(needsOnboarding(project({ projects: [], activeOrg: undefined }), false)).toBe(true)
    expect(needsOnboarding(project({ projects: [], activeOrg: undefined }), true)).toBe(true)
  })

  it('lets the demo account open its lone brand with no analysis', () => {
    expect(needsOnboarding(project(), true)).toBe(false)
  })

  it('leaves people alone once an analysis exists, or while data is still loading', () => {
    expect(needsOnboarding(project({ run: { id: 1 } }), false)).toBe(false)
    expect(needsOnboarding(project({ orgsResolved: false }), false)).toBe(false)
    expect(needsOnboarding(project({ runsResolved: false }), false)).toBe(false)
    expect(needsOnboarding(project({ email: '' }), false)).toBe(false)
  })
})

describe('guardTarget', () => {
  const base = { isViewer: false, pathname: '/dashboard/fiverr' }

  it('routes to onboarding, or the customer list for staff', () => {
    expect(guardTarget({ ...base, project: project(), isDemo: false })).toBe('/onboarding')
    expect(guardTarget({ ...base, project: project(), isDemo: false, isViewer: true })).toBe(
      '/dashboard/customers',
    )
  })

  it('stays put for the demo account', () => {
    expect(guardTarget({ ...base, project: project(), isDemo: true })).toBeNull()
  })
})

describe('isDemoAccount', () => {
  it('matches the configured demo email, ignoring case and spaces', () => {
    expect(isDemoAccount(' Demo@Gmail.com ', 'demo@gmail.com')).toBe(true)
    expect(isDemoAccount('other@gmail.com', 'demo@gmail.com')).toBe(false)
  })

  it('is never true when no demo account is configured', () => {
    expect(isDemoAccount('demo@gmail.com', undefined)).toBe(false)
    expect(isDemoAccount('', '')).toBe(false)
  })
})
