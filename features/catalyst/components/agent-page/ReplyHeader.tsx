'use client'

import { Steps, StepsContent, StepsTrigger } from '@/components/prompt-kit/steps'
import { stepLogo, type RawStep } from '@/features/catalyst/agent-tool-labels'
import {
  thoughtFor,
  usedTools,
  workSteps,
} from '@/features/catalyst/components/agent-page/reply-meta'
import { ReplySteps } from '@/features/catalyst/components/agent-page/ReplySteps'
import { ToolIcon } from '@/features/catalyst/components/agent-page/ToolIcon'
import type { AgentChatMessage } from '@/lib/api/agent-mode-chat'

/**
 * prompt-kit reads the app's shared colour tokens, which do not follow the dashboard's
 * dark theme. These map them to the dashboard's own, for everything inside.
 */
export const KIT_COLOURS =
  '[--muted-foreground:var(--cat-ink-3)] [--foreground:var(--cat-ink)] [--muted:var(--cat-border)]'

/** Only as wide as its words, so the arrow sits beside them. */
export const TRIGGER = 'w-auto text-[13px]'
/** The timeline draws its own line between the icons, so prompt-kit's bar is not needed. */
export const NO_BAR = <span hidden />
export const CONTENT = '[&>div]:mt-2.5 [&>div]:gap-x-0'

interface ReplyHeaderProps {
  message: AgentChatMessage
}

/** The trigger's words: "Thought for 12s, used 3 tools", or whichever half is known. */
function summary(thought: string, used: string): string {
  if (!thought) return used
  return `${thought}, ${used.charAt(0).toLowerCase()}${used.slice(1)}`
}

/** How many logos the closed line shows; the rest are in the list. */
const LOGOS_SHOWN = 4

/** The products behind a reply, by logo, once each. Nothing when it only read Signalor's own data. */
export function ToolStack({ steps }: { steps: RawStep[] }): JSX.Element | null {
  const byLogo = new Map(
    steps.flatMap(step => {
      const logo = stepLogo(step)
      return logo ? [[logo, step] as const] : []
    }),
  )
  if (byLogo.size === 0) return null
  return (
    <span aria-hidden className="mr-2 inline-flex shrink-0 items-center gap-1 align-middle">
      {[...byLogo].slice(0, LOGOS_SHOWN).map(([logo, step]) => (
        <ToolIcon key={logo} step={step} />
      ))}
    </span>
  )
}

/**
 * Above a reply: how long the agent thought and what it used, as a line that opens
 * to show each step. Plain text when there is nothing to open.
 */
export function ReplyHeader({ message }: ReplyHeaderProps): JSX.Element | null {
  const thought = thoughtFor(message.durationMs)
  const steps = workSteps(message.steps)
  if (!thought && steps.length === 0) return null
  if (steps.length === 0) {
    return <p className="mb-2 text-[13px] text-[var(--cat-ink-3)]">{thought}</p>
  }
  return (
    <Steps defaultOpen={false} className={`mb-3 ${KIT_COLOURS}`}>
      <StepsTrigger className={TRIGGER}>
        <ToolStack steps={steps} />
        {summary(thought, usedTools(steps.length, message.stats))}
      </StepsTrigger>
      <StepsContent bar={NO_BAR} className={CONTENT}>
        <ReplySteps steps={steps} />
      </StepsContent>
    </Steps>
  )
}
