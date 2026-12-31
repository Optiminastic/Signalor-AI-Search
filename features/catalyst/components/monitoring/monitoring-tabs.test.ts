import { describe, expect, it } from 'vitest'

import { resolve } from './MonitoringTabs'

const picked = (tab: string | null, view: string | null): string => {
  const { group, view: v } = resolve(tab, view)
  return `${group.key}/${v.key}`
}

describe('Signals tab resolution', () => {
  it('opens Visibility on Cited URLs', () => {
    expect(picked('visibility', null)).toBe('visibility/cited-urls')
  })

  it('gives Keywords its own tab, gated by the keywords section', () => {
    expect(picked('keywords', null)).toBe('keywords/keywords')
    expect(resolve('keywords', null).view.section).toBe('keywords')
  })

  it('opens a keywords link written as a sub-view name', () => {
    expect(picked('keywords', 'keywords')).toBe('keywords/keywords')
  })

  it('gives Competitors its own tab', () => {
    expect(picked('competitors', null)).toBe('competitors/competitors')
  })

  it('follows an old Visibility > Competitors link to the new tab', () => {
    expect(picked('visibility', 'competitors')).toBe('competitors/competitors')
  })

  it('sends the retired Market Intel view to Cited URLs', () => {
    expect(picked('visibility', 'intel')).toBe('visibility/cited-urls')
  })

  it('sends old Health links to AI readiness', () => {
    expect(picked('website', 'siteone')).toBe('website/crawlers')
    expect(picked('siteone', null)).toBe('website/crawlers')
  })

  it('still resolves old one-level links and unknown tabs', () => {
    expect(picked('insights', null)).toBe('visibility/insights')
    expect(picked('nope', null)).toBe('prompts/prompts')
  })
})
