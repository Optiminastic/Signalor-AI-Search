import { Steps, StepsContent, StepsTrigger } from '@/components/prompt-kit/steps'
import { TextShimmer } from '@/components/prompt-kit/text-shimmer'
import { workingOn } from '@/features/catalyst/components/agent-page/reply-meta'
import { KIT_COLOURS, ToolStack } from '@/features/catalyst/components/agent-page/ReplyHeader'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

interface WorkingReplyProps {
  message: AgentChatMessage
}

/** One sweep of the shimmer, in seconds: quick enough to read as "working". */
const SHIMMER_SECONDS = 2

/**
 * A reply being written, as prompt-kit's Steps with a shimmering trigger: what the
 * agent is doing right now, and each tool listed under it as it finishes.
 */
export function WorkingReply({ message }: WorkingReplyProps): JSX.Element {
  const steps = message.steps
  const now = <TextShimmer duration={SHIMMER_SECONDS}>{workingOn(steps)}</TextShimmer>
  if (steps.length === 0) {
    return (
      <p role="status" className={`cat-agent-enter text-sm ${KIT_COLOURS}`}>
        {now}
      </p>
    )
  }
  return (
    <div role="status" className="cat-agent-enter">
      <Steps defaultOpen className={KIT_COLOURS}>
        <StepsTrigger>
          <ToolStack steps={steps} />
          {now}
        </StepsTrigger>
        <StepsContent>
          <ReplySteps steps={steps} />
        </StepsContent>
      </Steps>
    </div>
  )
}
