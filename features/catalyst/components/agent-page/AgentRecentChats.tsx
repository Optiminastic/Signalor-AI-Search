'use client'

import { MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { timeAgo } from '@/features/catalyst/components/agent-page/home/home-model'
import type { AgentChatSummary } from '@/lib/api/agent-mode-chat'

const MAX_RECENT = 4

export interface RecentChatsProps {
  chats: AgentChatSummary[]
  href: (chatId: string) => string
}

/** The latest few chats under the composer on the new-chat screen. */
export function AgentRecentChats({ chats, href }: RecentChatsProps): JSX.Element | null {
  // Read once per mount: relative times don't need to tick while the page is open.
  const [now] = useState(() => Date.now())
  if (chats.length === 0) return null
  return (
    <section aria-label="Recent chats" className="w-full">
      <h2 className="mb-2 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
        Recent chats
      </h2>
      <ul className="divide-y divide-[var(--cat-border)] overflow-hidden rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85">
        {chats.slice(0, MAX_RECENT).map(chat => (
          <li key={chat.id}>
            <Link
              href={href(chat.id)}
              className="flex items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]"
            >
              <MessageSquare
                size={14}
                strokeWidth={1.9}
                aria-hidden="true"
                className="shrink-0 text-[var(--cat-ink-3)]"
              />
              <span className="min-w-0 flex-1 truncate">{chat.title}</span>
              {chat.updatedAt && (
                <time
                  dateTime={chat.updatedAt}
                  className="shrink-0 text-[11.5px] text-[var(--cat-ink-3)] tabular-nums"
                >
                  {timeAgo(chat.updatedAt, now)}
                </time>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
