import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/** The composer's status line: connected tools and the agent's tool count. */
const statusSchema = z.object({
  connected: z.array(z.object({ key: z.string(), label: z.string() })),
  tools: z.number(),
})

export type AgentStatus = z.infer<typeof statusSchema>

export async function getAgentStatus(orgSlug: string): Promise<AgentStatus> {
  return agentModeRequest(programPath(orgSlug, 'agent-status'), statusSchema)
}
