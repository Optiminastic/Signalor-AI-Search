import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Agent memory: the notes the Growth Agent keeps about a brand between chats.
 * Backed by `/api/growth/programs/<org>/memories/` (be/apps/growth_agent/views_memory.py).
 */

const rawMemory = z.object({
  id: z.number(),
  text: z.string(),
  source: z.enum(['chat', 'owner']).catch('chat'),
  created_at: z.string(),
})

const memoriesEnvelope = z.object({
  memories: z.array(rawMemory),
  limit: z.number().catch(0),
})

/** One saved note, as the screens use it. */
export interface AgentMemory {
  id: number
  text: string
  /** `chat`: the Agent saved it from a conversation. `owner`: typed in by the owner. */
  source: 'chat' | 'owner'
  createdAt: string
}

export interface AgentMemories {
  memories: AgentMemory[]
  /** The most notes a brand can keep. */
  limit: number
}

/** Longest note the server accepts. */
export const MEMORY_MAX_CHARS = 300

function toMemories(data: z.infer<typeof memoriesEnvelope>): AgentMemories {
  return {
    limit: data.limit,
    memories: data.memories.map(m => ({
      id: m.id,
      text: m.text,
      source: m.source,
      createdAt: m.created_at,
    })),
  }
}

export async function listMemories(orgSlug: string): Promise<AgentMemories> {
  return toMemories(await agentModeRequest(programPath(orgSlug, 'memories'), memoriesEnvelope))
}

export async function addMemory(orgSlug: string, text: string): Promise<AgentMemories> {
  const options = { method: 'POST' as const, body: { text } }
  return toMemories(
    await agentModeRequest(programPath(orgSlug, 'memories'), memoriesEnvelope, options),
  )
}

export async function deleteMemory(orgSlug: string, memoryId: number): Promise<void> {
  const path = programPath(orgSlug, 'memories', String(memoryId))
  await agentModeRequest(path, z.unknown(), { method: 'DELETE' })
}
