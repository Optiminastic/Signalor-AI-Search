'use client'

import { Steps, StepsContent, StepsTrigger } from '@/components/prompt-kit/steps'
import {
  foldSteps,
  stepLogo,
  toolFamily,
  type RawStep,
} from '@/features/catalyst/agent-tool-labels'
import { thoughtFor, usedTools } from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import { ToolIcon } from '@/features/catalyst/components/agent-page/ToolIcon'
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

/** How many icons the closed line shows; the rest are in the list. */
const STACK_SHOWN = 4

/** One icon per different thing the agent used: each app or product once, each kind of work once. */
function distinctSteps(steps: RawStep[]): RawStep[] {
  const seen = new Map<string, RawStep>()
  for (const step of foldSteps(steps)) {
    const key = stepLogo(step) ?? toolFamily(step.tool)
    if (!seen.has(key)) seen.set(key, step)
  }
  return [...seen.values()].slice(0, STACK_SHOWN)
}

/** The tools behind a reply at a glance, before the list is opened. */
export function ToolStack({ steps }: { steps: RawStep[] }): JSX.Element {
  return (
    <span aria-hidden className="mr-2 inline-flex shrink-0 items-center gap-1 align-middle">
      {distinctSteps(steps).map(step => (
        <ToolIcon key={`${step.tool}:${step.app ?? ''}`} step={step} />
      ))}
    </span>
  )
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
      <StepsTrigger>
        <ToolStack steps={steps} />
        {summary(thought, usedTools(steps.length, message.stats))}
      </StepsTrigger>
      <StepsContent>
        <ReplySteps steps={steps} thought={thought} />
      </StepsContent>
    </Steps>
  )
}
