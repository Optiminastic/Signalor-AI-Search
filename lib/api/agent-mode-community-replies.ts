import { z } from 'zod'

import type { CommunityPlatform } from '@/lib/api/agent-mode-community'
import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Reply actions (Reddit and Quora): threads worth an honest reply, each with a
 * suggested draft the owner edits and posts themselves. Signalor never posts.
 * Also the brand's topic words, which keep the Social pages on-topic.
 */
export type ReplyStatus = 'open' | 'posted' | 'dismissed'
export type ReplyVariant = 'help' | 'recommend'

const replySchema = z
  .object({
    id: z.number(),
    key: z.string(),
    url: z.string(),
    title: z.string().catch(''),
    snippet: z.string().catch(''),
    community: z.string().catch(''),
    engines: z.array(z.string()).catch([]),
    origin: z.enum(['weekly', 'owner']).catch('owner'),
    status: z.enum(['open', 'posted', 'dismissed']).catch('open'),
    variant: z.enum(['help', 'recommend']).catch('help'),
    suggested_text: z.string().catch(''),
    edited_text: z.string().catch(''),
    text: z.string().catch(''),
    angle: z.string().catch(''),
    flags: z.array(z.string()).catch([]),
    drafted_at: z.string().nullable().catch(null),
    done_at: z.string().nullable().catch(null),
  })
  .transform(r => ({
    id: r.id,
    key: r.key,
    url: r.url,
    title: r.title,
    snippet: r.snippet,
    community: r.community,
    engines: r.engines,
    origin: r.origin,
    status: r.status as ReplyStatus,
    variant: r.variant as ReplyVariant,
    suggestedText: r.suggested_text,
    editedText: r.edited_text,
    text: r.text,
    angle: r.angle,
    flags: r.flags,
    draftedAt: r.drafted_at,
    doneAt: r.done_at,
  }))

export type CommunityReply = z.infer<typeof replySchema>

const allowanceSchema = z.object({
  cap: z.number().catch(0),
  used: z.number().catch(0),
  remaining: z.number().nullable().catch(null),
})

/** The plan's monthly allowance of outreach and reply drafts. A cap of 0 means no limit. */
export type MonthlyAllowance = z.infer<typeof allowanceSchema>

const repliesSchema = z
  .object({
    replies: z.array(replySchema).catch([]),
    drafts_today: z.number().catch(0),
    daily_draft_limit: z.number().catch(20),
    weekly_picks: z.number().catch(5),
    monthly_allowance: allowanceSchema.catch({ cap: 0, used: 0, remaining: null }),
  })
  .transform(r => ({
    replies: r.replies,
    draftsToday: r.drafts_today,
    dailyDraftLimit: r.daily_draft_limit,
    weeklyPicks: r.weekly_picks,
    monthlyAllowance: r.monthly_allowance,
  }))

export type CommunityReplies = z.infer<typeof repliesSchema>

export async function getReplies(
  orgSlug: string,
  platform: CommunityPlatform,
): Promise<CommunityReplies> {
  return agentModeRequest(programPath(orgSlug, 'community', platform, 'replies'), repliesSchema)
}

export interface DraftReplyInput {
  key: string
  variant: ReplyVariant
  /** The owner's own point for this reply (optional). */
  angle?: string
}

/** Ask for a fresh suggested reply (the backend allows a few a day). */
export async function draftReply(
  orgSlug: string,
  platform: CommunityPlatform,
  input: DraftReplyInput,
): Promise<CommunityReply> {
  return agentModeRequest(programPath(orgSlug, 'community', platform, 'replies'), replySchema, {
    method: 'POST',
    body: { key: input.key, variant: input.variant, angle: input.angle ?? '' },
  })
}

export interface ReplyChange {
  id: number
  editedText?: string
  status?: ReplyStatus
}

export async function updateReply(
  orgSlug: string,
  platform: CommunityPlatform,
  change: ReplyChange,
): Promise<CommunityReply> {
  const body: Record<string, string> = {}
  if (change.editedText !== undefined) body.edited_text = change.editedText
  if (change.status !== undefined) body.status = change.status
  return agentModeRequest(
    programPath(orgSlug, 'community', platform, 'replies', String(change.id)),
    replySchema,
    { method: 'PATCH', body },
  )
}

const topicSchema = z.object({
  words: z.array(z.string()).catch([]),
  facts: z.string().catch(''),
})

export async function saveTopicWords(orgSlug: string, words: string[]): Promise<string[]> {
  const data = await agentModeRequest(programPath(orgSlug, 'community', 'topic'), topicSchema, {
    method: 'POST',
    body: { words },
  })
  return data.words
}

/** Save the owner's "Business facts for replies": the only business facts a draft may state. */
export async function saveReplyFacts(orgSlug: string, facts: string): Promise<string> {
  const data = await agentModeRequest(programPath(orgSlug, 'community', 'topic'), topicSchema, {
    method: 'POST',
    body: { facts },
  })
  return data.facts
}
