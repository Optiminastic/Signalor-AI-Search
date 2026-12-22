'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import { loadErrorMessage } from '@/features/catalyst/agent-approvals'
import type { CommunityPlatform } from '@/lib/api/agent-mode-community'
import {
  draftReply,
  getReplies,
  updateReply,
  type CommunityReplies,
  type CommunityReply,
  type DraftReplyInput,
  type ReplyChange,
} from '@/lib/api/agent-mode-community-replies'
import { queryKeys } from '@/lib/query-keys'

export interface CommunityRepliesState {
  data: CommunityReplies | null
  isLoading: boolean
  loadError: string | null
  /** The reply action for a thread key, when there is one. */
  byKey: (key: string) => CommunityReply | undefined
  draft: (input: DraftReplyInput) => void
  /** The thread key being drafted right now, if any. */
  draftingKey: string | null
  draftError: string | null
  update: (change: ReplyChange) => void
}

function upsert(
  data: CommunityReplies | undefined,
  reply: CommunityReply,
): CommunityReplies | undefined {
  if (!data) return data
  const others = data.replies.filter(r => r.id !== reply.id)
  return { ...data, replies: [reply, ...others] }
}

/** Reply actions for the brand in the URL: list, draft, edit, mark posted or dismissed. */
export function useCommunityReplies(platform: CommunityPlatform): CommunityRepliesState {
  const params = useParams()
  const orgSlug = typeof params?.slug === 'string' ? params.slug : ''
  const queryClient = useQueryClient()
  const key = queryKeys.agentMode.communityReplies(orgSlug, platform)
  const query = useQuery({
    queryKey: key,
    queryFn: () => getReplies(orgSlug, platform),
    enabled: Boolean(orgSlug),
  })
  const store = (reply: CommunityReply): void => {
    queryClient.setQueryData<CommunityReplies>(key, old => upsert(old, reply))
  }
  const drafting = useMutation({
    mutationFn: (input: DraftReplyInput) => draftReply(orgSlug, platform, input),
    retry: false,
    onSuccess: reply => {
      store(reply)
      void queryClient.invalidateQueries({ queryKey: key })
    },
  })
  const updating = useMutation({
    mutationFn: (c: ReplyChange) => updateReply(orgSlug, platform, c),
    onSuccess: store,
  })
  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    loadError: query.error ? loadErrorMessage(query.error) : null,
    byKey: k => query.data?.replies.find(r => r.key === k),
    draft: input => drafting.mutate(input),
    draftingKey: drafting.isPending ? (drafting.variables?.key ?? null) : null,
    draftError: drafting.error ? loadErrorMessage(drafting.error) : null,
    update: change => updating.mutate(change),
  }
}
