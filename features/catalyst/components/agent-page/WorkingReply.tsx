import { Steps, StepsContent, StepsTrigger } from '@/components/prompt-kit/steps'
import { TextShimmer } from '@/components/prompt-kit/text-shimmer'
import { workingOn, workSteps } from '@/features/catalyst/components/agent-page/reply-meta'
import {
  CONTENT,
  KIT_COLOURS,
  NO_BAR,
  ToolStack,
  TRIGGER,
} from '@/features/catalyst/components/agent-page/ReplyHeader'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

interface WorkingReplyProps {
  message: AgentChatMessage
}

/** One sweep of the shimmer, in seconds: quick enough to read as "working". */
const SHIMMER_SECONDS = 2

/**
 * A reply being written, as prompt-kit's Steps with a shimmering trigger: that
 * it is working, and each step listed under it as it finishes.
 */
export function WorkingReply({ message }: WorkingReplyProps): JSX.Element {
  const steps = workSteps(message.steps)
  const now = <TextShimmer duration={SHIMMER_SECONDS}>{workingOn(steps)}</TextShimmer>
  if (steps.length === 0) {
    return (
      <p role="status" className={`cat-agent-enter text-[13px] ${KIT_COLOURS}`}>
        {now}
      </p>
    )
  }
  return (
    <div role="status" className="cat-agent-enter">
      <Steps defaultOpen className={KIT_COLOURS}>
        <StepsTrigger className={TRIGGER}>
          <ToolStack steps={steps} />
          {now}
        </StepsTrigger>
        <StepsContent bar={NO_BAR} className={CONTENT}>
          <ReplySteps steps={steps} />
        </StepsContent>
      </Steps>
    </div>
  )
}
