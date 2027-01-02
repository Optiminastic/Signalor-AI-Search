import { describe, expect, it } from 'vitest'

import { onboardingEntry } from './onboarding-entry'

const lg = { id: 80, name: 'LG', url: 'https://www.lg.com' }
const known = { lookupFailed: false, orgsResolved: true, runsResolved: true, run: undefined }

describe('onboardingEntry', () => {
  it('sends an account with an analysed brand to its dashboard', () => {
    expect(onboardingEntry({ ...known, projects: [lg], run: { id: 1 } }, false).kind).toBe(
      'dashboard',
    )
  })

  it('sends an account with several brands to its dashboard, analysed or not', () => {
    const projects = [lg, { ...lg, id: 81 }]
    expect(onboardingEntry({ ...known, runsResolved: false, projects }, false).kind).toBe(
      'dashboard',
    )
  })

  it('carries on with the one brand that was never analysed', () => {
    expect(onboardingEntry({ ...known, projects: [lg] }, false)).toEqual({
      kind: 'resume',
      brand: lg,
    })
  })

  it('starts for a new account', () => {
    expect(onboardingEntry({ ...known, projects: [] }, false).kind).toBe('start')
  })

  it('waits until the brands and their analyses are known', () => {
    expect(onboardingEntry({ ...known, orgsResolved: false, projects: [] }, false).kind).toBe(
      'wait',
    )
    expect(onboardingEntry({ ...known, runsResolved: false, projects: [lg] }, false).kind).toBe(
      'wait',
    )
  })

  it('starts when adding a brand on purpose, or when the lookup failed', () => {
    expect(onboardingEntry({ ...known, projects: [lg], run: { id: 1 } }, true).kind).toBe('start')
    const failed = { ...known, lookupFailed: true, orgsResolved: false, projects: [] }
    expect(onboardingEntry(failed, false).kind).toBe('start')
  })
})
