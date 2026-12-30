import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { useReplies } from '@/features/catalyst/components/socials/community/RepliesContext'
import {
  replyDraftItems,
  type ReplyDraftItem,
} from '@/features/catalyst/components/socials/community/reply-draft-items'
import { ThreadReply } from '@/features/catalyst/components/socials/community/ThreadReply'
import type { CommunityThread } from '@/lib/api/agent-mode-community'
import { ExternalLink } from '@/lib/icons'

interface ReplyDraftsCardProps {
  platformLabel: string
  opportunities: CommunityThread[]
}

function DraftRow({ item, open }: { item: ReplyDraftItem; open: boolean }): JSX.Element {
  return (
    <li className="flex flex-col gap-1.5 border-t border-[var(--cat-border)] py-3 first:border-t-0">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="inline-flex items-start gap-1.5 text-[13.5px] font-semibold text-[var(--cat-ink)] hover:underline"
      >
        <span className="min-w-0">{item.title}</span>
        <ExternalLink size={13} className="mt-0.5 shrink-0 text-[var(--cat-ink-3)]" />
      </a>
      {item.community && <p className="text-[11.5px] text-[var(--cat-ink-3)]">{item.community}</p>}
      <ThreadReply threadKey={item.key} defaultOpen={open} />
    </li>
  )
}

/** The reply drafts for this platform: written ones, then threads to write one for. */
export function ReplyDraftsCard({
  platformLabel,
  opportunities,
}: ReplyDraftsCardProps): JSX.Element | null {
  const replies = useReplies()
  if (!replies || replies.isLoading) return null
  const items = replyDraftItems(replies.data?.replies ?? [], opportunities)
  return (
    <Card>
      <CardHead title="Reply drafts" />
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        {`Replies to ${platformLabel} threads where you aren’t mentioned yet. We write the draft; you edit it and post it yourself.`}
      </p>
      {items.length === 0 ? (
        <p className="py-3 text-[12.5px] text-[var(--cat-ink-2)]">
          {`No ${platformLabel} threads to reply to yet. When a search finds one, you can write a draft here.`}
        </p>
      ) : (
        <ul>
          {items.map((item, i) => (
            <DraftRow key={item.key} item={item} open={item.hasDraft || i === 0} />
          ))}
        </ul>
      )}
    </Card>
  )
}
