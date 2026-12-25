import type {
  AgentBrain,
  BrainEdge,
  BrainKind,
  BrainNode,
  BrainStatus,
} from '@/lib/api/agent-mode-brain'

/** A column of the map. The brand and the other things the Agent is always told share one. */
export type BrainColumn = Exclude<BrainKind, 'core'>

/** Left to right: what runs, what it can do, what it knows about the brand, what it can read, its tools. */
export const COLUMN_ORDER: readonly BrainColumn[] = ['job', 'skill', 'brand', 'knowledge', 'source']

export function columnOf(kind: BrainKind): BrainColumn {
  return kind === 'core' ? 'brand' : kind
}

export const NODE_WIDTH = 184
export const NODE_HEIGHT = 56
export const COLUMN_GAP = 44
export const ROW_GAP = 10
/** Room above each column for its heading. */
export const HEADER_HEIGHT = 28

/** A status that asks the owner to do something. */
export type Flag = Exclude<BrainStatus, 'ok'>
/** Most useful first: a note to review is the one thing only the owner can do. */
export const FLAGS: readonly Flag[] = [
  'review',
  'empty',
  'stale',
  'not_connected',
  'off',
  'unavailable',
]

export interface Position {
  x: number
  y: number
}

export interface BrainLayout {
  positions: Map<string, Position>
  /** The heading of each column that has items, with its left edge. */
  columns: { kind: BrainColumn; x: number; count: number }[]
  width: number
  height: number
}

function neighbours(edges: BrainEdge[]): Map<string, string[]> {
  const linked = new Map<string, string[]>()
  for (const edge of edges) {
    linked.set(edge.from, [...(linked.get(edge.from) ?? []), edge.to])
    linked.set(edge.to, [...(linked.get(edge.to) ?? []), edge.from])
  }
  return linked
}

/** The items of each column, in the order the server sent them (already grouped). */
function columnsOf(nodes: BrainNode[]): Map<BrainColumn, BrainNode[]> {
  const columns = new Map<BrainColumn, BrainNode[]>()
  for (const node of nodes) {
    const column = columnOf(node.kind)
    columns.set(column, [...(columns.get(column) ?? []), node])
  }
  return columns
}

/**
 * Where each item sits: one column per kind, top-aligned under its heading.
 * A column is ordered by the average row of what its items link to in the columns
 * already placed, so links cross less; items with no such link keep their order.
 * The brand column is never reordered: its parts read in the order of the brand card.
 */
export function layoutBrain(brain: Pick<AgentBrain, 'nodes' | 'edges'>): BrainLayout {
  const linked = neighbours(brain.edges)
  const byKind = columnsOf(brain.nodes)
  const rows = new Map<string, number>()
  const positions = new Map<string, Position>()
  const columns: BrainLayout['columns'] = []
  let tallest = 0
  for (const kind of COLUMN_ORDER) {
    const nodes = byKind.get(kind)
    if (!nodes) continue
    const x = columns.length * (NODE_WIDTH + COLUMN_GAP)
    const weight = (node: BrainNode, index: number): number => {
      const placed = (linked.get(node.id) ?? []).flatMap(id => rows.get(id) ?? [])
      return placed.length ? placed.reduce((sum, row) => sum + row, 0) / placed.length : index
    }
    const ordered = nodes
      .map((node, index) => ({
        node,
        weight: kind === 'brand' ? index : weight(node, index),
        index,
      }))
      .sort((a, b) => a.weight - b.weight || a.index - b.index)
    ordered.forEach(({ node }, row) => {
      rows.set(node.id, row)
      positions.set(node.id, { x, y: HEADER_HEIGHT + row * (NODE_HEIGHT + ROW_GAP) })
    })
    columns.push({ kind, x, count: nodes.length })
    tallest = Math.max(tallest, nodes.length)
  }
  return {
    positions,
    columns,
    width: Math.max(columns.length * (NODE_WIDTH + COLUMN_GAP) - COLUMN_GAP, 0),
    height: HEADER_HEIGHT + Math.max(tallest * (NODE_HEIGHT + ROW_GAP) - ROW_GAP, 0),
  }
}

export interface BrainStats {
  items: number
  links: number
  /** How many items carry each flag. */
  flags: Record<Flag, number>
  /** Items that ask the owner to do something. */
  needsYou: number
}

export function brainStats(brain: Pick<AgentBrain, 'nodes' | 'edges'>): BrainStats {
  const flags = Object.fromEntries(FLAGS.map(flag => [flag, 0])) as Record<Flag, number>
  for (const node of brain.nodes) if (node.status !== 'ok') flags[node.status] += 1
  const needsYou = Object.values(flags).reduce((sum, count) => sum + count, 0)
  return { items: brain.nodes.length, links: brain.edges.length, flags, needsYou }
}

export function matchesSearch(node: BrainNode, term: string): boolean {
  const needle = term.trim().toLowerCase()
  if (!needle) return true
  return [node.title, node.description, node.group].some(text =>
    text.toLowerCase().includes(needle),
  )
}

interface EmphasisInput {
  brain: Pick<AgentBrain, 'nodes' | 'edges'>
  selected: string | null
  term: string
  flags: readonly Flag[]
}

/**
 * Which items stay at full strength; null when nothing narrows the view. A selected
 * item shows itself and what it links to; otherwise the search must match, and the
 * item must carry one of the flags that are switched on.
 */
export function emphasised({ brain, selected, term, flags }: EmphasisInput): Set<string> | null {
  if (selected) {
    const shown = new Set([selected])
    for (const edge of brain.edges) {
      if (edge.from === selected) shown.add(edge.to)
      if (edge.to === selected) shown.add(edge.from)
    }
    return shown
  }
  if (!term.trim() && flags.length === 0) return null
  const flagged = (node: BrainNode): boolean =>
    flags.length === 0 || flags.some(flag => node.status === flag)
  return new Set(
    brain.nodes.filter(node => matchesSearch(node, term) && flagged(node)).map(node => node.id),
  )
}

export interface NodeLinks {
  incoming: BrainEdge[]
  outgoing: BrainEdge[]
}

export function linksOf(edges: BrainEdge[], id: string): NodeLinks {
  return {
    incoming: edges.filter(edge => edge.to === id),
    outgoing: edges.filter(edge => edge.from === id),
  }
}

/** Share of a limit that is used, from 0 to 1; 0 when there is no limit. */
export function shareUsed(size: { used: number; cap: number }): number {
  return size.cap > 0 ? Math.min(size.used / size.cap, 1) : 0
}

/** A question to send the Agent about one item, so it answers from what it actually knows. */
export function askAbout(node: BrainNode): string {
  if (node.kind === 'job')
    return `What does "${node.title}" do for my brand, and what did it last do?`
  if (node.kind === 'skill') return `Show me an example of what you can do with "${node.title}".`
  if (node.kind === 'source') return `What would connecting ${node.title} let you do for my brand?`
  return `Tell me what you know from "${node.title}" and what I should do about it.`
}
