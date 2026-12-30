'use client'

import { useState } from 'react'

import { PLATFORM_META } from '@/features/catalyst/components/socials/community/platform-meta'
import { useReplies } from '@/features/catalyst/components/socials/community/RepliesContext'
import {
  ReplyAsk,
  type ReplyRequest,
} from '@/features/catalyst/components/socials/community/ReplyAsk'
import { ReplyDraft } from '@/features/catalyst/components/socials/community/ReplyDraft'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'
import { Check } from '@/lib/icons'

interface ReplyCardProps {
  threadKey: string
}

function Done({ reply, onUndo }: { reply: CommunityReply; onUndo: () => void }): JSX.Element {
  const posted = reply.status === 'posted'
  return (
    <p className="inline-flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-3)]">
      {posted && <Check size={13} />}
      {posted ? 'You posted a reply' : 'Marked not for you'}
      <button
        type="button"
        onClick={onUndo}
        className="font-medium text-[var(--cat-ink-2)] underline"
      >
        Undo
      </button>
    </p>
  )
}

/** Under a Reddit thread or Quora question: ask for a suggested reply, then edit, copy and mark it. Never posts. */
export function ReplyCard({ threadKey }: ReplyCardProps): JSX.Element | null {
  const replies = useReplies()
  const [asked, setAsked] = useState(false)
  if (!replies || !threadKey) return null
  const reply = replies.byKey(threadKey)
  const busy = replies.draftingKey === threadKey
  const ask = ({ variant, angle }: ReplyRequest): void => {
    setAsked(true)
    replies.draft({ key: threadKey, variant, angle })
  }
  if (reply && reply.status !== 'open') {
    return <Done reply={reply} onUndo={() => replies.update({ id: reply.id, status: 'open' })} />
  }
  if (!reply?.text) {
    const error = asked && !busy ? replies.draftError : null
    return (
      <ReplyAsk
        brand={replies.brand}
        busy={busy}
        error={error}
        note={replies.allowanceNote}
        onAsk={ask}
      />
    )
  }
  return (
    <ReplyDraft
      key={`${reply.id}-${reply.draftedAt ?? ''}`}
      reply={reply}
      platformLabel={PLATFORM_META[replies.platform].label}
      busy={busy}
      onSave={text => replies.update({ id: reply.id, editedText: text })}
      onRewrite={() => ask({ variant: reply.variant, angle: reply.angle })}
      onStatus={status => replies.update({ id: reply.id, status })}
    />
  )
}
