import { describe, expect, it } from 'vitest'

import {
  connectedSummary,
  filterIntegrations,
  orderIntegrations,
  type Integration,
} from '@/features/catalyst/components/agent-page/tools/integrations-model'

function tool(name: string, overrides: Partial<Integration> = {}): Integration {
  return {
    id: name.toLowerCase(),
    name,
    logo: '',
    uses: ['read'],
    connected: false,
    detail: '',
    inUse: false,
    busy: false,
    error: null,
    connect: { kind: 'none' },
    connectWithKey: null,
    disconnect: null,
    ...overrides,
  }
}

const TOOLS = [
  tool('Gmail', { uses: ['send'], connected: true }),
  tool('Hunter', { uses: ['contacts'] }),
  tool('Notion'),
]

describe('filterIntegrations', () => {
  it('shows everything by default, in the list order', () => {
    const shown = filterIntegrations(TOOLS, { query: ' ', status: 'all' })
    expect(shown.map(t => t.name)).toEqual(['Gmail', 'Hunter', 'Notion'])
  })

  it('finds a tool by its name or by what it is used for', () => {
    expect(filterIntegrations(TOOLS, { query: 'NOT', status: 'all' })).toHaveLength(1)
    const byUse = filterIntegrations(TOOLS, { query: 'contacts', status: 'all' })
    expect(byUse.map(t => t.name)).toEqual(['Hunter'])
  })

  it('narrows to connected or not connected', () => {
    expect(filterIntegrations(TOOLS, { query: '', status: 'connected' })).toHaveLength(1)
    expect(filterIntegrations(TOOLS, { query: '', status: 'available' })).toHaveLength(2)
  })
})

describe('connectedSummary', () => {
  it('counts what is connected', () => {
    expect(connectedSummary(TOOLS)).toBe('1 of 3 connected')
    expect(connectedSummary([])).toBe('0 of 0 connected')
  })
})

describe('orderIntegrations', () => {
  it('puts search, analytics, the site platform and apps above the rest', () => {
    const ids = [
      'gmail',
      'hunter',
      'keywords:signalor',
      'keywords:search_console',
      'buffer',
      'google-business-profile',
      'app:notion',
      'own:shopify',
      'own:google-analytics',
    ]
    const ordered = orderIntegrations(ids.map(id => tool(id, { id })))
    expect(ordered.map(t => t.id)).toEqual([
      'keywords:search_console',
      'own:google-analytics',
      'own:shopify',
      'google-business-profile',
      'app:notion',
      'gmail',
      'hunter',
      'keywords:signalor',
      'buffer',
    ])
  })
})
