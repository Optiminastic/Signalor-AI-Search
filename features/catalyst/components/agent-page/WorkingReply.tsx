import { usedTools, workingOn } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'
import { DraftingCompass } from '@/lib/icons'

const META_ROW = 'flex min-w-0 items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]'

interface WorkingReplyProps {
  message: AgentChatMessage
}

/** A reply being written: what the agent is doing right now, updated as each tool runs. */
export function WorkingReply({ message }: WorkingReplyProps): JSX.Element {
  const steps = message.steps
  return (
    <div role="status" className="cat-agent-enter flex flex-col gap-1.5">
      <p className={META_ROW}>
        {/* One calm dot is the only motion: it says "working" without pulling the eye. */}
        <span aria-hidden className="grid size-[14px] shrink-0 place-items-center">
          <span className="cat-agent-pulse bg-primary size-1.5 rounded-full" />
        </span>
        <span className="font-medium text-[var(--cat-ink-2)]">
          {steps.length ? 'Working' : 'Thinking'}
        </span>
      </p>
      {steps.length > 0 && (
        <>
          <p className={META_ROW}>
            <DraftingCompass size={14} strokeWidth={1.8} aria-hidden className="shrink-0" />
            <span className="truncate">
              {usedTools(steps.length, message.stats)} · {workingOn(steps)}
            </span>
          </p>
          {/* Each tool shows as it finishes, so a long turn is never a blank wait. */}
          <ReplySteps steps={steps} />
        </>
      )}
    </div>
  )
}
