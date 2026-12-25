'use client'

import { Steps, StepsContent, StepsTrigger } from '@/components/prompt-kit/steps'
import { thoughtFor, usedTools } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

/**
 * prompt-kit reads the app's shared colour tokens, which do not follow the dashboard's
 * dark theme. These map them to the dashboard's own, for everything inside.
 */
export const KIT_COLOURS =
  '[--muted-foreground:var(--cat-ink-3)] [--foreground:var(--cat-ink)] [--muted:var(--cat-border)]'

interface ReplyHeaderProps {
  message: AgentChatMessage
}

/** The trigger's words: "Thought for 12s, used 3 tools", or whichever half is known. */
function summary(thought: string, used: string): string {
  if (!thought) return used
  return `${thought}, ${used.charAt(0).toLowerCase()}${used.slice(1)}`
}

/**
 * Above a reply: how long the agent thought and what it used, as a prompt-kit Steps
 * list that opens to show each tool. Plain text when it used none.
 */
export function ReplyHeader({ message }: ReplyHeaderProps): JSX.Element | null {
  const thought = thoughtFor(message.durationMs)
  const steps = message.steps
  if (!thought && steps.length === 0) return null
  if (steps.length === 0) {
    return <p className="mb-2 text-sm text-[var(--cat-ink-3)]">{thought}</p>
  }
  return (
    <Steps defaultOpen={false} className={`mb-3 ${KIT_COLOURS}`}>
      <StepsTrigger>{summary(thought, usedTools(steps.length, message.stats))}</StepsTrigger>
      <StepsContent>
        <ReplySteps steps={steps} thought={thought} />
      </StepsContent>
    </Steps>
  )
}
