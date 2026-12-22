import { z } from 'zod'

import { agentModeRequest, programPath } from '@/lib/api/agent-mode-request'

/**
 * Social pages (Reddit, Quora): threads AI engines cite for the brand's tracked
 * prompts, plus the threads Google returns for them (weekly prompt-presence check).
 * Without Agent mode only the AI-cited threads exist (the search needs Agent mode).
 * Titles, snippets and links only; engagement (upvotes, comments) isn't available.
 */
export const COMMUNITY_PLATFORMS = ['reddit', 'quora'] as const
export type CommunityPlatform = (typeof COMMUNITY_PLATFORMS)[number]

const threadSchema = z
  .object({
    key: z.string().catch(''),
    url: z.string(),
    title: z.string().catch(''),
    snippet: z.string().catch(''),
    community: z.string().catch(''),
    engines: z.array(z.string()).catch([]),
    cited_for: z.array(z.string()).catch([]),
    discussed_for: z.array(z.string()).catch([]),
    mentions_brand: z.boolean().catch(false),
    competitors: z.array(z.string()).catch([]),
    is_question: z.boolean().catch(false),
  })
  .transform(t => ({
    key: t.key,
    url: t.url,
    title: t.title || t.url,
    snippet: t.snippet,
    community: t.community,
    engines: t.engines,
    citedFor: t.cited_for,
    discussedFor: t.discussed_for,
    mentionsBrand: t.mentions_brand,
    competitors: t.competitors,
    isQuestion: t.is_question,
  }))

export type CommunityThread = z.infer<typeof threadSchema>

const summarySchema = z
  .object({
    cited_threads: z.number().catch(0),
    discussed_threads: z.number().catch(0),
    brand_threads: z.number().catch(0),
    competitor_threads: z.number().catch(0),
    communities: z.number().catch(0),
  })
  .transform(s => ({
    citedThreads: s.cited_threads,
    discussedThreads: s.discussed_threads,
    brandThreads: s.brand_threads,
    competitorThreads: s.competitor_threads,
    communities: s.communities,
  }))

export type CommunitySummary = z.infer<typeof summarySchema>

const communitySchema = z.object({
  name: z.string(),
  threads: z.number(),
  cited: z.number().catch(0),
})
export type CommunityGroup = z.infer<typeof communitySchema>

const voiceSchema = z
  .object({ name: z.string(), threads: z.number(), is_brand: z.boolean().catch(false) })
  .transform(v => ({ name: v.name, threads: v.threads, isBrand: v.is_brand }))
export type CommunityVoice = z.infer<typeof voiceSchema>

const reportSchema = z
  .object({
    platform: z.enum(COMMUNITY_PLATFORMS),
    brand: z.string().catch(''),
    agent_mode: z.boolean().catch(false),
    checked_at: z.string().nullable().catch(null),
    checking: z.boolean().catch(false),
    tracked_prompts: z.number().catch(0),
    topic_words: z.array(z.string()).catch([]),
    reply_facts: z.string().catch(''),
    off_topic_hidden: z.number().catch(0),
    summary: summarySchema,
    threads: z.array(threadSchema).catch([]),
    communities: z.array(communitySchema).catch([]),
    share_of_voice: z.array(voiceSchema).catch([]),
    questions: z.array(threadSchema).catch([]),
    opportunities: z.array(threadSchema).catch([]),
  })
  .transform(r => ({
    platform: r.platform,
    brand: r.brand,
    agentMode: r.agent_mode,
    checkedAt: r.checked_at,
    checking: r.checking,
    trackedPrompts: r.tracked_prompts,
    topicWords: r.topic_words,
    replyFacts: r.reply_facts,
    offTopicHidden: r.off_topic_hidden,
    summary: r.summary,
    threads: r.threads,
    communities: r.communities,
    shareOfVoice: r.share_of_voice,
    questions: r.questions,
    opportunities: r.opportunities,
  }))

export type CommunityReport = z.infer<typeof reportSchema>

export async function getCommunity(
  orgSlug: string,
  platform: CommunityPlatform,
): Promise<CommunityReport> {
  return agentModeRequest(programPath(orgSlug, 'community', platform), reportSchema)
}
