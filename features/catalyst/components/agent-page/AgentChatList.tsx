import Link from 'next/link'

import type { AgentChatSummary } from '@/lib/api/agent-mode-chat'

const MAX_LISTED = 30
interface AgentChatListProps {
  chats: AgentChatSummary[]
  /** The chat on screen; none is marked while a Workspace page is open. */
  activeChatId: string | undefined
  chatHref: (chatId: string) => string
  onPick: () => void
}

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
    new Date(iso),
  )
}

/** The brand's previous chats, newest first, each opening its own URL. */
export function AgentChatList(props: AgentChatListProps): JSX.Element {
  const { chats, activeChatId, chatHref, onPick } = props
  if (chats.length === 0) {
    return <p className="px-3 py-2 text-[12px] text-[var(--cat-ink-3)]">No previous chats yet.</p>
  }
  return (
    <>
      {chats.slice(0, MAX_LISTED).map(chat => (
        <Link
          key={chat.id}
          href={chatHref(chat.id)}
          onClick={onPick}
          className={`flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-[13px] hover:bg-[var(--cat-hover)] ${chat.id === activeChatId ? 'bg-[var(--cat-hover)] font-medium text-[var(--cat-ink)]' : 'text-[var(--cat-ink-2)]'}`}
        >
          <span className="truncate">{chat.title}</span>
          <span className="shrink-0 text-[11px] text-[var(--cat-ink-3)]">
            {formatWhen(chat.updatedAt)}
          </span>
        </Link>
      ))}
    </>
  )
}
