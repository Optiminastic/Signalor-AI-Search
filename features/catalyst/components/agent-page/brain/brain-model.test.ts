import { describe, expect, it } from 'vitest'

import {
  askAbout,
  brainStats,
  emphasised,
  HEADER_HEIGHT,
  layoutBrain,
  linksOf,
  matchesSearch,
  NODE_HEIGHT,
  ROW_GAP,
  shareUsed,
} from '@/features/catalyst/components/agent-page/brain/brain-model'
import type { BrainEdge, BrainNode } from '@/lib/api/agent-mode-brain'

function node(id: string, kind: BrainNode['kind'], extra: Partial<BrainNode> = {}): BrainNode {
  return {
    id,
    kind,
    title: id,
    description: '',
    group: '',
    status: 'ok',
    statusNote: '',
    updated: null,
    text: '',
    facts: [],
    size: null,
    link: null,
    ...extra,
  }
}

const edge = (from: string, to: string): BrainEdge => ({ from, to, kind: 'reads' })

const NODES = [
  node('chat', 'job'),
  node('review', 'job', { status: 'off' }),
  node('read', 'skill'),
  node('plan', 'skill'),
  node('memory', 'core', { status: 'empty', title: 'Memory notes' }),
  node('prompts', 'knowledge', { description: 'Every tracked prompt' }),
  node('gmail', 'source', { status: 'not_connected' }),
]
const EDGES = [
  edge('chat', 'read'),
  edge('chat', 'plan'),
  edge('review', 'plan'),
  edge('read', 'prompts'),
]
const BRAIN = { nodes: NODES, edges: EDGES }

describe('layoutBrain', () => {
  it('gives each kind its own column, left to right', () => {
    const layout = layoutBrain(BRAIN)
    expect(layout.columns.map(column => column.kind)).toEqual([
      'job',
      'skill',
      'brand',
      'knowledge',
      'source',
    ])
    const x = (id: string): number => layout.positions.get(id)?.x ?? -1
    expect(x('chat')).toBeLessThan(x('read'))
    expect(x('read')).toBeLessThan(x('prompts'))
    expect(x('chat')).toBe(x('review'))
  })

  it('stacks a column under its heading without overlap', () => {
    const layout = layoutBrain(BRAIN)
    expect(layout.positions.get('chat')?.y).toBe(HEADER_HEIGHT)
    expect(layout.positions.get('review')?.y).toBe(HEADER_HEIGHT + NODE_HEIGHT + ROW_GAP)
    expect(layout.height).toBe(HEADER_HEIGHT + 2 * NODE_HEIGHT + ROW_GAP)
  })

  it('puts the brand and the other always-told items in one column, brand first', () => {
    const nodes = [node('prefs', 'core'), node('voice', 'brand'), node('audience', 'brand')]
    const layout = layoutBrain({ nodes: [nodes[1], nodes[2], nodes[0]], edges: [] })
    expect(layout.columns).toEqual([{ kind: 'brand', x: 0, count: 3 }])
    const y = (id: string): number => layout.positions.get(id)?.y ?? -1
    expect(y('voice')).toBeLessThan(y('audience'))
    expect(y('audience')).toBeLessThan(y('prefs'))
  })

  it('leaves out a column with no items', () => {
    const layout = layoutBrain({ nodes: [node('chat', 'job'), node('gmail', 'source')], edges: [] })
    expect(layout.columns.map(column => column.kind)).toEqual(['job', 'source'])
  })

  it('orders a column by what its items link to', () => {
    const nodes = [
      node('a', 'job'),
      node('b', 'job'),
      node('for-b', 'skill'),
      node('for-a', 'skill'),
    ]
    const layout = layoutBrain({ nodes, edges: [edge('a', 'for-a'), edge('b', 'for-b')] })
    const y = (id: string): number => layout.positions.get(id)?.y ?? -1
    expect(y('for-a')).toBeLessThan(y('for-b'))
  })
})

describe('brainStats', () => {
  it('counts what needs the owner', () => {
    const stats = brainStats(BRAIN)
    expect(stats.items).toBe(7)
    expect(stats.links).toBe(4)
    expect(stats.needsYou).toBe(3)
    expect(stats.flags).toMatchObject({ off: 1, empty: 1, not_connected: 1, stale: 0 })
  })
})

describe('emphasised', () => {
  const base = { brain: BRAIN, selected: null, term: '', flags: [] as const }

  it('narrows nothing by default', () => {
    expect(emphasised(base)).toBeNull()
  })

  it('shows a selected item with everything it links to', () => {
    expect(emphasised({ ...base, selected: 'read' })).toEqual(new Set(['read', 'chat', 'prompts']))
  })

  it('matches the search against title and description', () => {
    expect(emphasised({ ...base, term: 'tracked' })).toEqual(new Set(['prompts']))
    expect(matchesSearch(NODES[4], '  MEMORY ')).toBe(true)
  })

  it('keeps items with any flag that is on', () => {
    const shown = emphasised({ ...base, flags: ['off', 'not_connected'] })
    expect(shown).toEqual(new Set(['review', 'gmail']))
  })
})

describe('helpers', () => {
  it('splits links into incoming and outgoing', () => {
    const links = linksOf(EDGES, 'plan')
    expect(links.incoming.map(e => e.from)).toEqual(['chat', 'review'])
    expect(links.outgoing).toEqual([])
  })

  it('reads how full a limit is', () => {
    expect(shareUsed({ used: 15, cap: 30 })).toBe(0.5)
    expect(shareUsed({ used: 40, cap: 30 })).toBe(1)
    expect(shareUsed({ used: 3, cap: 0 })).toBe(0)
  })

  it('asks a question that names the item', () => {
    for (const item of NODES) expect(askAbout(item)).toContain(item.title)
  })
})
