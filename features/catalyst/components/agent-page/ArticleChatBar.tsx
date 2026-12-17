'use client'

import Link from 'next/link'

import type { AgentChatSummary } from '@/lib/api/agent-mode-chat'
import { ArrowLeft } from '@/lib/icons'

interface ArticleChatBarProps {
  orgSlug: string
  chat: AgentChatSummary | undefined
}

const PREFIX = 'Edit: '

/** In a chat opened with "Edit with Agent": which article it edits, and the way back to it. */
export function ArticleChatBar({ orgSlug, chat }: ArticleChatBarProps): JSX.Element | null {
  if (!chat?.articleId) return null
  const title = chat.title.startsWith(PREFIX) ? chat.title.slice(PREFIX.length) : chat.title
  return (
    <div className="relative z-10 mx-auto mb-2 flex w-full max-w-[920px] items-center gap-3 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-surface)] px-3 py-2 text-[12.5px]">
      <span className="min-w-0 flex-1 truncate text-[var(--cat-ink-2)]">
        Editing article: <span className="font-semibold text-[var(--cat-ink)]">{title}</span>
      </span>
      <Link
        href={`/dashboard/${orgSlug}/content?article=${chat.articleId}`}
        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#e04a3d] hover:underline"
      >
        <ArrowLeft size={13} /> Back to article
      </Link>
    </div>
  )
}
