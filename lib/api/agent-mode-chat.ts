import { z } from 'zod'

import {
  dashboardCardSchema,
  ownerPromptSchema,
  type DashboardCard,
  type OwnerPrompt,
} from '@/lib/api/agent-mode-cards'
import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/** Agent mode chat: one conversation per brand, answered by ranking-be's agent. */

/** The step the server adds when its check sent a reply back for correction. */
export const VERIFY_STEP = 'verify_reply'

/** What the server's check still could not confirm in a reply. */
export interface ReplyCheck {
  /** Figures that are in neither the dashboard nor a tool result. */
  unverified: string[]
  /** The reply says something was done, but nothing was changed this turn. */
  unbacked: boolean
}

export const chatMessageSchema = z
  .object({
    id: z.number(),
    role: z.enum(['user', 'assistant']),
    status: z.enum(['pending', 'complete', 'failed']),
    content: z.string(),
    tool_trace: z.array(
      z.object({
        tool: z.string(),
        write: z.boolean(),
        ok: z.boolean().catch(true),
        stat: z.string().optional(),
        /** The connected app this step worked with ("notion"), for its logo. */
        app: z.string().optional().catch(undefined),
        task_ids: z.array(z.number()).optional(),
        // A card that does not match a known shape is dropped; the reply still shows.
        card: dashboardCardSchema.optional().catch(undefined),
        prompt: ownerPromptSchema.optional().catch(undefined),
        // Set by the check on the finished reply (`verify_reply`), when it found something.
        unverified: z.array(z.string()).optional().catch(undefined),
        unbacked: z.boolean().optional().catch(undefined),
      }),
    ),
    // How long a finished reply took; null while it is being written.
    duration_ms: z.number().nullable().catch(null),
  })
  .transform(m => ({
    id: m.id,
    role: m.role,
    status: m.status,
    content: m.content,
    // An article edit is only a proposal on the article, not a change to the plan.
    changedPlan: m.tool_trace.some(t => t.write && t.tool !== 'propose_article_edit'),
    /** Tools the agent used for this reply, in order (for the live activity canvas). */
    tools: m.tool_trace.map(t => t.tool),
    /** Every tool call, in order, with whether it worked (shown live while pending). */
    steps: m.tool_trace.map(t => ({ tool: t.tool, ok: t.ok, app: t.app })),
    /** Headlines from the tools ("scanned 1,240 citations"), first one shown beside the tool count. */
    stats: m.tool_trace.flatMap(t => (t.stat ? [t.stat] : [])),
    durationMs: m.duration_ms,
    /** Tasks a drafting tool started for this reply, shown as live cards under it. */
    cardTaskIds: m.tool_trace.flatMap(t => t.task_ids ?? []),
    /** What the Agent read from the dashboard for this reply, shown as cards under it. */
    dashboardCards: m.tool_trace.flatMap((t): DashboardCard[] => (t.card ? [t.card] : [])),
    /** Buttons and questions the Agent put under this reply for the owner. */
    prompts: m.tool_trace.flatMap((t): OwnerPrompt[] => (t.prompt ? [t.prompt] : [])),
    /** What the check on this reply could not confirm; null when it was clean. */
    check:
      m.tool_trace.flatMap((t): ReplyCheck[] =>
        t.tool === VERIFY_STEP && !t.ok
          ? [{ unverified: t.unverified ?? [], unbacked: t.unbacked ?? false }]
          : [],
      )[0] ?? null,
  }))

const chatEnvelope = z.object({ messages: z.array(chatMessageSchema) })

const chatSummarySchema = z
  .object({
    id: z.string(),
    title: z.string(),
    updated_at: z.string(),
    article_id: z.number().nullable().catch(null).default(null),
  })
  .transform(c => ({
    id: c.id,
    title: c.title || 'Untitled chat',
    updatedAt: c.updated_at,
    /** The Content Studio article this chat edits ("Edit with Agent"), if any. */
    articleId: c.article_id,
  }))

const chatListEnvelope = z.object({ conversations: z.array(chatSummarySchema) })
const startedEnvelope = z.object({
  conversation: chatSummarySchema,
  messages: z.array(chatMessageSchema),
})

export type AgentChatMessage = z.infer<typeof chatMessageSchema>
export type AgentChatSummary = z.infer<typeof chatSummarySchema>

/** The brand's saved chats, most recent first. */
export async function listChats(orgSlug: string): Promise<AgentChatSummary[]> {
  return (await agentModeRequest(programPath(orgSlug, 'chats'), chatListEnvelope)).conversations
}

/** The composer's toggles: a stronger model ("Think") and web search ("Search"). */
export interface ChatTurnOptions {
  think: boolean
  search: boolean
}

export const DEFAULT_TURN: ChatTurnOptions = { think: false, search: false }

/** The dashboard page a new chat was opened from; the server ignores names it does not know. */
export interface ChatOrigin {
  page: string
  item?: number
}

interface StartChatOptions {
  turn?: ChatTurnOptions
  origin?: ChatOrigin | null
}

/** Starts a new chat with its first question; returns the chat and its thread. */
export async function startChat(
  orgSlug: string,
  message: string,
  { turn = DEFAULT_TURN, origin = null }: StartChatOptions = {},
): Promise<{ chat: AgentChatSummary; messages: AgentChatMessage[] }> {
  const body = { message, ...turn, ...(origin ?? {}) }
  const options = { method: 'POST' as const, body }
  const data = await agentModeRequest(programPath(orgSlug, 'chats'), startedEnvelope, options)
  return { chat: data.conversation, messages: data.messages }
}

export async function getChat(orgSlug: string, chatId: string): Promise<AgentChatMessage[]> {
  const path = programPath(orgSlug, 'chats', encodeURIComponent(chatId))
  return (await agentModeRequest(path, chatEnvelope)).messages
}

interface SendChatOptions {
  orgSlug: string
  chatId: string
  message: string
  turn?: ChatTurnOptions
}

export async function sendChat({
  orgSlug,
  chatId,
  message,
  turn = DEFAULT_TURN,
}: SendChatOptions): Promise<AgentChatMessage[]> {
  const path = programPath(orgSlug, 'chats', encodeURIComponent(chatId))
  const options = { method: 'POST' as const, body: { message, ...turn } }
  return (await agentModeRequest(path, chatEnvelope, options)).messages
}

const articleChatEnvelope = z.object({ conversation: chatSummarySchema })

/** The chat that edits this article: its latest one, or a new one when `fresh`. */
export async function openArticleChat(
  orgSlug: string,
  articleId: number,
  fresh = false,
): Promise<AgentChatSummary> {
  const options = { method: 'POST' as const, body: { article_id: articleId, fresh } }
  const path = programPath(orgSlug, 'chats/article')
  return (await agentModeRequest(path, articleChatEnvelope, options)).conversation
}
