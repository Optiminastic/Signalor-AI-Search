'use client'

import { useEffect, useState } from 'react'

import { AgentRichText } from '@/features/catalyst/components/agent-page/AgentRichText'
import { CopyReply } from '@/features/catalyst/components/agent-page/CopyReply'
import { cardToolKeys } from '@/features/catalyst/components/agent-page/dashboard-cards'
import { DashboardCards } from '@/features/catalyst/components/agent-page/DashboardCards'
import { JumpToLatest } from '@/features/catalyst/components/agent-page/JumpToLatest'
import { OutreachCards } from '@/features/catalyst/components/agent-page/OutreachCards'
import { replyActions } from '@/features/catalyst/components/agent-page/reply-actions'
import { ReplyActionChips } from '@/features/catalyst/components/agent-page/ReplyActionChips'
import { ReplyHeader } from '@/features/catalyst/components/agent-page/ReplyHeader'
import { WorkingReply } from '@/features/catalyst/components/agent-page/WorkingReply'
import { useFollowLatest } from '@/hooks/useFollowLatest'
import { useTypewriter } from '@/hooks/useTypewriter'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

// A flat tinted block on the right: the two sides separate by position and surface alone.
const USER_BUBBLE =
  'max-w-[80%] rounded-2xl rounded-br-md bg-[var(--cat-hover)] px-3.5 py-2 text-[14px] leading-[1.6] break-words whitespace-pre-wrap text-[var(--cat-ink)]'
const AGENT_BUBBLE = 'group min-w-0 w-full text-[14px] leading-[1.65] text-[var(--cat-ink)]'

interface AgentThreadProps {
  /** The reading-column classes, shared with the header and the composer. */
  column: string
  messages: AgentChatMessage[]
  error: string | null
  /** Sends a suggested follow-up; suggestions are hidden while a reply is being written. */
  onAsk: (question: string) => void
  busy: boolean
}

const BOLD_MARK = '**'

/** While typing, close a half-typed **bold** so the raw markers never flash on screen. */
function closeOpenBold(text: string): string {
  const marks = text.split(BOLD_MARK).length - 1
  return marks % 2 === 1 ? `${text}${BOLD_MARK}` : text
}

interface AgentReplyProps {
  message: AgentChatMessage
  onGrow: () => void
  /** Only the latest reply offers next steps. */
  actions: { asked: string[]; onAsk: (question: string) => void } | null
}

/** Under a finished reply: what it read, the drafts it started, what it changed, copy, and next steps. */
function ReplyExtras({ message, onGrow, actions }: AgentReplyProps): JSX.Element {
  const complete = message.status === 'complete'
  return (
    <>
      <DashboardCards cards={message.dashboardCards} />
      {message.cardTaskIds.length > 0 && (
        <OutreachCards taskIds={message.cardTaskIds} onGrow={onGrow} />
      )}
      {message.changedPlan && (
        <p className="text-primary-ink mt-2 text-[11px] font-medium">Plan updated</p>
      )}
      {complete && <CopyReply text={message.content} />}
      {complete && actions && (
        <ReplyActionChips
          actions={replyActions(
            [...message.tools, ...cardToolKeys(message.dashboardCards)],
            message.content,
            actions.asked,
          )}
          onAsk={actions.onAsk}
        />
      )}
    </>
  )
}

function AgentReply({ message, onGrow, actions }: AgentReplyProps): JSX.Element {
  // A reply that mounts while pending is being written during this visit, so it
  // types out when it lands; replies loaded from history render at once.
  const [animate] = useState(message.status === 'pending')
  const { visible, typing } = useTypewriter(message.content, animate)
  useEffect(() => {
    if (typing) onGrow()
  }, [visible, typing, onGrow])

  if (message.status === 'pending') return <WorkingReply message={message} />
  return (
    <div className={AGENT_BUBBLE}>
      <ReplyHeader message={message} />
      <AgentRichText text={typing ? closeOpenBold(visible) : visible} />
      {!typing && <ReplyExtras message={message} onGrow={onGrow} actions={actions} />}
    </div>
  )
}

/** One message: the owner's on the right in a tinted block, the agent's across the column. */
function ThreadMessage({ message, onGrow, actions }: AgentReplyProps): JSX.Element {
  if (message.role === 'user') {
    return (
      <div className="cat-agent-enter flex justify-end">
        <p className={USER_BUBBLE}>{message.content}</p>
      </div>
    )
  }
  return (
    <div className="cat-agent-enter flex justify-start">
      <AgentReply message={message} onGrow={onGrow} actions={actions} />
    </div>
  )
}

/** The live conversation with the agent, newest at the bottom. It owns the scroll area. */
export function AgentThread(props: AgentThreadProps): JSX.Element {
  const { column, messages, error, onAsk, busy } = props
  const last = messages[messages.length - 1]
  const asked = messages.filter(m => m.role === 'user').map(m => m.content)
  const nextSteps = busy ? null : { asked, onAsk }
  const latestKey = `${String(last?.id ?? '')}:${last?.status ?? ''}`
  const { viewport, end, following, onScroll, keepUp, jumpToLatest } = useFollowLatest(
    latestKey,
    last?.role === 'user',
  )

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={viewport}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-color:var(--cat-border)_transparent] [scrollbar-width:thin]"
      >
        <div className={`${column} flex flex-1 flex-col`}>
          <div className="flex flex-1 flex-col gap-6 pt-3 pb-8" aria-live="polite">
            {messages.map(message => (
              <ThreadMessage
                key={message.id}
                message={message}
                onGrow={keepUp}
                actions={message.id === last?.id ? nextSteps : null}
              />
            ))}
            {error && (
              <p role="alert" className={`${AGENT_BUBBLE} text-primary-ink`}>
                {error}
              </p>
            )}
            <div ref={end} />
          </div>
        </div>
      </div>
      {!following && <JumpToLatest onClick={jumpToLatest} />}
    </div>
  )
}
