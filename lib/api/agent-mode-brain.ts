import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * The Agent's brain: one map of what it runs, can do, is told at the start of every
 * chat and run, can read, and which outside tools it uses.
 * Backed by `/api/growth/programs/<org>/brain/` (be/apps/growth_agent/views_brain.py).
 */

const KINDS = ['job', 'skill', 'brand', 'core', 'knowledge', 'source'] as const
const STATUSES = ['ok', 'review', 'empty', 'stale', 'off', 'not_connected', 'unavailable'] as const
const LINKS = ['page', 'tab', 'tools', 'memory'] as const

const rawNode = z.object({
  id: z.string(),
  kind: z.enum(KINDS),
  title: z.string(),
  description: z.string().catch(''),
  group: z.string().catch(''),
  status: z.enum(STATUSES).catch('ok'),
  status_note: z.string().catch(''),
  updated: z.string().nullable().catch(null),
  text: z.string().catch(''),
  facts: z.array(z.object({ label: z.string(), value: z.string() })).catch([]),
  size: z.object({ used: z.number(), cap: z.number(), unit: z.string() }).nullable().catch(null),
  link: z
    .object({ type: z.enum(LINKS), target: z.string() })
    .nullable()
    .catch(null),
})

const brainEnvelope = z.object({
  nodes: z.array(rawNode),
  edges: z.array(z.object({ from: z.string(), to: z.string(), kind: z.string() })),
  always_loaded: z.object({ used: z.number(), cap: z.number() }),
})

export type BrainKind = (typeof KINDS)[number]
export type BrainStatus = (typeof STATUSES)[number]

export interface BrainNode {
  id: string
  kind: BrainKind
  title: string
  description: string
  /** Where it sits or when it is used, in a few words. */
  group: string
  status: BrainStatus
  /** Why the status is not `ok`, in words the owner can act on. */
  statusNote: string
  /** ISO day the content last changed, when that is known. */
  updated: string | null
  /** What the Agent itself is given for this item. */
  text: string
  facts: { label: string; value: string }[]
  /** How full it is against its limit, when it has one. */
  size: { used: number; cap: number; unit: string } | null
  /**
   * Where the owner can act on it: a dashboard page, a board tab, the tools menu, or
   * memory (with the topic its notes are filed under as the target).
   */
  link: { type: (typeof LINKS)[number]; target: string } | null
}

export interface BrainEdge {
  from: string
  to: string
  /** How `from` uses `to`, e.g. "reads". */
  kind: string
}

export interface AgentBrain {
  nodes: BrainNode[]
  edges: BrainEdge[]
  /** Characters every chat turn and run starts with, against the most they can be. */
  alwaysLoaded: { used: number; cap: number }
}

function toNode(raw: z.infer<typeof rawNode>): BrainNode {
  const { status_note: statusNote, ...rest } = raw
  return { ...rest, statusNote }
}

export async function getBrain(orgSlug: string): Promise<AgentBrain> {
  const data = await agentModeRequest(programPath(orgSlug, 'brain'), brainEnvelope)
  return { nodes: data.nodes.map(toNode), edges: data.edges, alwaysLoaded: data.always_loaded }
}
