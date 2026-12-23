import { describe, expect, it } from 'vitest'

import { isLandingHost, landingRouteForHost } from '@/lib/landing-hosts'

describe('landingRouteForHost', () => {
  it('maps each landing subdomain to its page', () => {
    expect(landingRouteForHost('get.signalor.ai')).toBe('/get')
    expect(landingRouteForHost('try.signalor.ai')).toBe('/try')
    expect(landingRouteForHost('use.signalor.ai')).toBe('/use')
  })

  it('maps the local dev hosts the same way', () => {
    expect(landingRouteForHost('get.localhost')).toBe('/get')
    expect(landingRouteForHost('try.localhost')).toBe('/try')
    expect(landingRouteForHost('use.localhost')).toBe('/use')
  })

  it('ignores the port and the letter case', () => {
    expect(landingRouteForHost('try.localhost:3002')).toBe('/try')
    expect(landingRouteForHost('USE.Signalor.AI')).toBe('/use')
  })

  it('returns null for the main site, unknown hosts and a missing header', () => {
    expect(landingRouteForHost('signalor.ai')).toBeNull()
    expect(landingRouteForHost('www.signalor.ai')).toBeNull()
    expect(landingRouteForHost('evil-try.signalor.ai')).toBeNull()
    expect(landingRouteForHost('localhost:3002')).toBeNull()
    expect(landingRouteForHost(null)).toBeNull()
  })
})

describe('isLandingHost', () => {
  it('is true only for hosts that have a landing page', () => {
    expect(isLandingHost('try.signalor.ai')).toBe(true)
    expect(isLandingHost('signalor.ai')).toBe(false)
    expect(isLandingHost(null)).toBe(false)
  })
})
