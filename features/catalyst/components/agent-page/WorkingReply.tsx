import { usedTools, workingOn } from '@/features/catalyst/components/agent-page/reply-meta'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'
import { Brain, DraftingCompass } from '@/lib/icons'

/** Three dots that walk while the reply is being written. */
const DOT_DELAYS = ['0ms', '140ms', '280ms'] as const
const META_ROW = 'flex min-w-0 items-center gap-2 text-[12.5px]'

interface WorkingReplyProps {
  message: AgentChatMessage
}

/** A reply being written: what the agent is doing right now, updated as each tool runs. */
export function WorkingReply({ message }: WorkingReplyProps): JSX.Element {
  const steps = message.steps
  return (
    <div role="status" className="flex flex-col gap-1.5">
      <p className={`${META_ROW} text-[var(--cat-ink-3)]`}>
        <Brain size={14} strokeWidth={1.8} aria-hidden className="shrink-0" />
        <span className="cat-agent-shimmer font-medium">
          {steps.length ? 'Working' : 'Thinking'}
        </span>
        <span className="flex items-center gap-1" aria-hidden>
          {DOT_DELAYS.map(delay => (
            <span
              key={delay}
              className="size-1 animate-bounce rounded-full bg-[var(--cat-ink-3)] motion-reduce:animate-none"
              style={{ animationDelay: delay }}
            />
          ))}
        </span>
      </p>
      {steps.length > 0 && (
        <p className={`${META_ROW} text-[var(--cat-ink-3)]`}>
          <DraftingCompass size={14} strokeWidth={1.8} aria-hidden className="shrink-0" />
          <span className="truncate">
            {usedTools(steps.length, message.stats)} ·{' '}
            <span className="cat-agent-shimmer">{workingOn(steps)}</span>
          </span>
        </p>
      )}
    </div>
  )
}
