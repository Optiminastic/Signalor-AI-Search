import { describe, expect, it } from 'vitest'

import {
  matchesFilter,
  SHOW_ALL,
} from '@/features/catalyst/components/integrations/integration-filter'

const slack = { name: 'Slack', connected: true, description: 'Reports post to a channel.' }
const shopify = { name: 'Shopify', connected: false }

describe('matchesFilter', () => {
  it('shows everything by default', () => {
    expect(matchesFilter(slack, SHOW_ALL)).toBe(true)
    expect(matchesFilter(shopify, SHOW_ALL)).toBe(true)
  })

  it('searches the name and what the integration does', () => {
    expect(matchesFilter(slack, { query: ' SLA ', status: 'all' })).toBe(true)
    expect(matchesFilter(slack, { query: 'channel', status: 'all' })).toBe(true)
    expect(matchesFilter(shopify, { query: 'channel', status: 'all' })).toBe(false)
  })

  it('narrows to connected or not connected', () => {
    expect(matchesFilter(slack, { query: '', status: 'connected' })).toBe(true)
    expect(matchesFilter(slack, { query: '', status: 'available' })).toBe(false)
    expect(matchesFilter(shopify, { query: '', status: 'available' })).toBe(true)
  })
})
