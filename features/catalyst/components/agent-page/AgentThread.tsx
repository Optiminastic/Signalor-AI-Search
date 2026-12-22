'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

import { AgentRichText } from '@/features/catalyst/components/agent-page/AgentRichText'
import { CopyReply } from '@/features/catalyst/components/agent-page/CopyReply'
import { OutreachCards } from '@/features/catalyst/components/agent-page/OutreachCards'
import { replyActions } from '@/features/catalyst/components/agent-page/reply-actions'
import { ReplyActionChips } from '@/features/catalyst/components/agent-page/ReplyActionChips'
import { ReplyHeader } from '@/features/catalyst/components/agent-page/ReplyHeader'
import { WorkingReply } from '@/features/catalyst/components/agent-page/WorkingReply'
import { useTypewriter } from '@/hooks/useTypewriter'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

// A flat tinted block on the right: the two sides separate by position and surface alone.
const USER_BUBBLE =
  'max-w-[80%] whitespace-pre-wrap rounded-md bg-[var(--cat-hover)] px-3.5 py-2 text-[14px] leading-[1.6] text-[var(--cat-ink)]'
const AGENT_BUBBLE = 'group min-w-0 w-full text-[14px] leading-[1.65] text-[var(--cat-ink)]'

interface AgentThreadProps {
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

/** Under a finished reply: the drafts it started, what it changed, copy, and next steps. */
function ReplyExtras({ message, onGrow, actions }: AgentReplyProps): JSX.Element {
  const complete = message.status === 'complete'
  return (
    <>
      {message.cardTaskIds.length > 0 && (
        <OutreachCards taskIds={message.cardTaskIds} onGrow={onGrow} />
      )}
      {message.changedPlan && (
        <p className="text-primary-ink mt-2 text-[11px] font-medium">Plan updated</p>
      )}
      {complete && <CopyReply text={message.content} />}
      {complete && actions && (
        <ReplyActionChips
          actions={replyActions(message.tools, message.content, actions.asked)}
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

interface ScrollToEnd {
  end: RefObject<HTMLDivElement | null>
  scrollToEnd: () => void
}

/** Keeps the newest message in view as messages arrive or finish. */
function useScrollToEnd(messages: AgentChatMessage[]): ScrollToEnd {
  const end = useRef<HTMLDivElement>(null)
  const lastId = messages[messages.length - 1]?.id
  const lastStatus = messages[messages.length - 1]?.status
  // Block bodies on purpose: newer browsers return a Promise from
  // scrollIntoView, and an effect that returns it makes React call the Promise
  // as a cleanup function on unmount ("destroy is not a function"), which
  // crashed the whole page.
  const scrollToEnd = useCallback((): void => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [])
  useEffect(() => {
    scrollToEnd()
  }, [lastId, lastStatus, scrollToEnd])
  return { end, scrollToEnd }
}

/** The live conversation with the agent, newest at the bottom (auto-scrolls). */
export function AgentThread({ messages, error, onAsk, busy }: AgentThreadProps): JSX.Element {
  const lastId = messages[messages.length - 1]?.id
  const asked = messages.filter(m => m.role === 'user').map(m => m.content)
  const nextSteps = busy ? null : { asked, onAsk }
  const { end, scrollToEnd } = useScrollToEnd(messages)

  return (
    <div className="flex flex-1 flex-col gap-6 pt-3 pb-8" aria-live="polite">
      {messages.map(message => (
        <div
          key={message.id}
          className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
        >
          {message.role === 'user' ? (
            <p className={USER_BUBBLE}>{message.content}</p>
          ) : (
            <AgentReply
              message={message}
              onGrow={scrollToEnd}
              actions={message.id === lastId ? nextSteps : null}
            />
          )}
        </div>
      ))}
      {error && (
        <p role="alert" className={`${AGENT_BUBBLE} text-primary-ink`}>
          {error}
        </p>
      )}
      <div ref={end} />
    </div>
  )
}
