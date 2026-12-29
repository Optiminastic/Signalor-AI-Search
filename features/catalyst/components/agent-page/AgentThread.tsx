'use client'

import { useEffect, useState } from 'react'

import { AgentRichText } from '@/features/catalyst/components/agent-page/AgentRichText'
import { CopyReply } from '@/features/catalyst/components/agent-page/CopyReply'
import { DashboardCards } from '@/features/catalyst/components/agent-page/DashboardCards'
import { JumpToLatest } from '@/features/catalyst/components/agent-page/JumpToLatest'
import { OutreachCards } from '@/features/catalyst/components/agent-page/OutreachCards'
import { PromptCards } from '@/features/catalyst/components/agent-page/PromptCards'
import { ReplyCheckNote } from '@/features/catalyst/components/agent-page/ReplyCheckNote'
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
  /** True for the newest message in the thread. */
  latest: boolean
  /** The owner's message this reply answered, if any. */
  asked: string | null
}

/**
 * Under a finished reply: what the check could not confirm, what it read, the drafts
 * it started, what the owner can do next, what it changed, and copy.
 */
function ReplyExtras({ message, onGrow, latest, asked }: AgentReplyProps): JSX.Element {
  const complete = message.status === 'complete'
  return (
    <>
      <ReplyCheckNote check={message.check} />
      <DashboardCards cards={message.dashboardCards} />
      {message.cardTaskIds.length > 0 && (
        <OutreachCards taskIds={message.cardTaskIds} onGrow={onGrow} />
      )}
      <PromptCards prompts={message.prompts} latest={latest} asked={asked} />
      {message.changedPlan && (
        <p className="text-primary-ink mt-2 text-[11px] font-medium">Plan updated</p>
      )}
      {complete && <CopyReply text={message.content} />}
    </>
  )
}

function AgentReply(props: AgentReplyProps): JSX.Element {
  const { message, onGrow } = props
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
      {!typing && <ReplyExtras {...props} />}
    </div>
  )
}

/** One message: the owner's on the right in a tinted block, the agent's across the column. */
function ThreadMessage(props: AgentReplyProps): JSX.Element {
  const { message } = props
  if (message.role === 'user') {
    return (
      <div className="cat-agent-enter flex justify-end">
        <p className={USER_BUBBLE}>{message.content}</p>
      </div>
    )
  }
  return (
    <div className="cat-agent-enter flex justify-start">
      <AgentReply {...props} />
    </div>
  )
}

/** The owner's message each reply answered: the nearest one above it. */
function askedBefore(messages: AgentChatMessage[]): (string | null)[] {
  let asked: string | null = null
  return messages.map(message => {
    if (message.role === 'user') asked = message.content
    return asked
  })
}

/** The live conversation with the agent, newest at the bottom. It owns the scroll area. */
export function AgentThread(props: AgentThreadProps): JSX.Element {
  const { column, messages, error } = props
  const last = messages[messages.length - 1]
  const asked = askedBefore(messages)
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
            {messages.map((message, index) => (
              <ThreadMessage
                key={message.id}
                message={message}
                onGrow={keepUp}
                latest={index === messages.length - 1}
                asked={asked[index] ?? null}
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
