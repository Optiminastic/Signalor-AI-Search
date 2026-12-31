'use client'

import { useState } from 'react'

import { useReplies } from '@/features/catalyst/components/socials/community/RepliesContext'
import { ReplyCard } from '@/features/catalyst/components/socials/community/ReplyCard'
import type { CommunityReply } from '@/lib/api/agent-mode-community-replies'
import { ChevronDown } from '@/lib/icons'

interface ThreadReplyProps {
  threadKey: string
  /** Open from the start (e.g. on the Actions page). */
  defaultOpen?: boolean
}

function toggleLabel(reply: CommunityReply | undefined): string {
  if (!reply) return 'Write a reply draft'
  if (reply.status === 'posted') return 'Replied'
  if (reply.status === 'dismissed') return 'Not for you'
  return reply.text ? 'Your draft reply' : 'Write a reply draft'
}

/** A collapsed "Write a reply draft" under a thread; opens the reply card. Needs a RepliesProvider. */
export function ThreadReply({
  threadKey,
  defaultOpen = false,
}: ThreadReplyProps): JSX.Element | null {
  const replies = useReplies()
  const [open, setOpen] = useState(defaultOpen)
  if (!replies || !threadKey) return null
  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex w-fit items-center gap-1 text-[12px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        {toggleLabel(replies.byKey(threadKey))}
        <ChevronDown size={12} className={`transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>
      {open && <ReplyCard threadKey={threadKey} />}
    </div>
  )
}
