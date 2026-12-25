import { workingOn } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

interface WorkingReplyProps {
  message: AgentChatMessage
}

/**
 * A reply being written: what the agent is doing right now, with a light sweeping
 * across the words, and each tool listed as it finishes. The sweep is the only motion,
 * and it stops for people who ask for reduced motion.
 */
export function WorkingReply({ message }: WorkingReplyProps): JSX.Element {
  const steps = message.steps
  return (
    <div role="status" className="cat-agent-enter flex flex-col gap-2">
      <p className="cat-agent-shimmer self-start text-[13px] font-medium">{workingOn(steps)}</p>
      {steps.length > 0 && <ReplySteps steps={steps} />}
    </div>
  )
}
