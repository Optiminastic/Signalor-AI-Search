import { StepsItem } from '@/components/prompt-kit/steps'
import {
  appName,
  foldSteps,
  toolLabel,
  type RawStep,
  type ToolStep,
} from '@/features/catalyst/agent-tool-labels'
import { ToolIcon } from '@/features/catalyst/components/agent-page/ToolIcon'

interface ReplyStepsProps {
  steps: RawStep[]
}

/** One tool in plain words, with a count when it ran several times in a row. */
function stepText(step: ToolStep): string {
  const times = step.times > 1 ? `, ${String(step.times)} times` : ''
  return `${toolLabel(step.tool)}${times}`
}

/** One step: its icon or logo, joined to the next by a thin line, and what was done. */
function StepRow({ step }: { step: ToolStep }): JSX.Element {
  return (
    <StepsItem className="group/step flex gap-2.5">
      <span className="flex flex-col items-center">
        <ToolIcon step={step} />
        <span
          aria-hidden
          className="my-0.5 w-px flex-1 bg-[var(--cat-border)] group-last/step:hidden"
        />
      </span>
      <span className="min-w-0 pb-3 text-[13px] leading-5 text-[var(--cat-ink-2)] group-last/step:pb-0">
        {stepText(step)}
        {step.app && <span className="text-[var(--cat-ink-3)]"> · {appName(step.app)}</span>}
        {!step.ok && <span className="text-[var(--cat-ink-3)]"> · did not work</span>}
      </span>
    </StepsItem>
  )
}

/**
 * What the agent did for a reply, as a light timeline: one line per tool, with the
 * logo of the product it used or an icon for what it looked at. The same tool run
 * several times in a row is one line with a count.
 */
export function ReplySteps({ steps }: ReplyStepsProps): JSX.Element {
  return (
    <div>
      {foldSteps(steps).map((step, index) => (
        <StepRow key={`${step.tool}-${String(index)}`} step={step} />
      ))}
    </div>
  )
}
