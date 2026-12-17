'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { useAgentChats } from '@/hooks/useAgentChats'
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

/** The chat open in the URL (/dashboard/<org>/agent-mode/<chatId>), if it edits an article. */
function useOpenArticleChat(orgSlug: string): AgentChatSummary | undefined {
  const chats = useAgentChats(orgSlug)
  const prefix = `/dashboard/${orgSlug}/agent-mode/`
  const path = usePathname()
  const chatId = path.startsWith(prefix) ? path.slice(prefix.length).split('/')[0] : ''
  return chats.find(c => c.id === chatId && c.articleId)
}

/** Top of the Workspace's Articles tab: the Content Studio article this chat is editing. */
export function EditingArticleCard({ orgSlug }: { orgSlug: string }): JSX.Element | null {
  const chat = useOpenArticleChat(orgSlug)
  if (!chat) return null
  return (
    <div className="mb-5">
      <h3 className="mb-2 text-[11.5px] font-semibold tracking-wide text-[var(--cat-ink-3)] uppercase">
        Editing in this chat
      </h3>
      <ArticleChatBar orgSlug={orgSlug} chat={chat} />
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        A Content Studio article on your own site. The articles below are separate: the Agent writes
        those for signalor.ai&apos;s sites.
      </p>
    </div>
  )
}
