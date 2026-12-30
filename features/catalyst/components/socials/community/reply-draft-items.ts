import type { CommunityThread } from '@/lib/api/agent-mode-community'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'

export interface ReplyDraftItem {
  key: string
  url: string
  title: string
  community: string
  hasDraft: boolean
}

/** How many threads without a draft yet are offered at once. */
const MAX_OPEN = 5

/** Written drafts first, then the threads most worth a reply. */
export function replyDraftItems(
  replies: CommunityReply[],
  opportunities: CommunityThread[],
): ReplyDraftItem[] {
  const drafts = replies.filter(r => r.text && r.status !== 'dismissed')
  const settled = new Set(replies.filter(r => r.text || r.status !== 'open').map(r => r.key))
  const open = opportunities.filter(t => t.key && !settled.has(t.key)).slice(0, MAX_OPEN)
  return [
    ...drafts.map(r => ({ ...pick(r), hasDraft: true })),
    ...open.map(t => ({ ...pick(t), hasDraft: false })),
  ]
}

function pick({
  key,
  url,
  title,
  community,
}: Omit<ReplyDraftItem, 'hasDraft'>): Omit<ReplyDraftItem, 'hasDraft'> {
  return { key, url, title, community }
}
