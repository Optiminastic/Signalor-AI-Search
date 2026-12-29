import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Agent memory: the notes the Growth Agent keeps about a brand between chats.
 * Backed by `/api/growth/programs/<org>/memories/` (be/apps/growth_agent/views_memory.py).
 */

const rawMemory = z.object({
  id: z.number(),
  text: z.string(),
  source: z.enum(['chat', 'owner', 'feedback']).catch('chat'),
  topic: z.string().catch('preferences'),
  evidence: z.string().catch(''),
  created_at: z.string(),
})

const memoriesEnvelope = z.object({
  memories: z.array(rawMemory),
  suggestions: z.array(rawMemory).catch([]),
  limit: z.number().catch(0),
})

/** One saved note, as the screens use it. */
export interface AgentMemory {
  id: number
  text: string
  /**
   * `chat`: the Agent saved it from a conversation. `owner`: typed in by the owner.
   * `feedback`: proposed from the reason the owner gave when rejecting a draft.
   */
  source: 'chat' | 'owner' | 'feedback'
  /** The part of the brand it is about (`voice`, `audience`, ...), or `preferences`. */
  topic: string
  /** Where a suggestion came from, in words for the owner; empty for other notes. */
  evidence: string
  createdAt: string
}

export interface AgentMemories {
  /** Notes the Agent follows. */
  memories: AgentMemory[]
  /** Notes proposed from the owner's feedback; the Agent ignores them until they are accepted. */
  suggestions: AgentMemory[]
  /** The most notes a brand can keep. */
  limit: number
}

/** Longest note the server accepts. */
export const MEMORY_MAX_CHARS = 300

function toMemory({ created_at: createdAt, ...rest }: z.infer<typeof rawMemory>): AgentMemory {
  return { ...rest, createdAt }
}

function toMemories(data: z.infer<typeof memoriesEnvelope>): AgentMemories {
  return {
    limit: data.limit,
    memories: data.memories.map(toMemory),
    suggestions: data.suggestions.map(toMemory),
  }
}

export async function listMemories(orgSlug: string): Promise<AgentMemories> {
  return toMemories(await agentModeRequest(programPath(orgSlug, 'memories'), memoriesEnvelope))
}

export interface NewMemory {
  text: string
  /** Defaults to `preferences` on the server. */
  topic?: string
}

export async function addMemory(orgSlug: string, note: NewMemory): Promise<AgentMemories> {
  const options = { method: 'POST' as const, body: note }
  return toMemories(
    await agentModeRequest(programPath(orgSlug, 'memories'), memoriesEnvelope, options),
  )
}

export async function deleteMemory(orgSlug: string, memoryId: number): Promise<void> {
  const path = programPath(orgSlug, 'memories', String(memoryId))
  await agentModeRequest(path, z.unknown(), { method: 'DELETE' })
}

/** Keeps a suggested note, so the Agent follows it from now on. */
export async function acceptMemory(orgSlug: string, memoryId: number): Promise<AgentMemories> {
  const path = programPath(orgSlug, 'memories', String(memoryId), 'accept')
  return toMemories(await agentModeRequest(path, memoriesEnvelope, { method: 'POST' }))
}
