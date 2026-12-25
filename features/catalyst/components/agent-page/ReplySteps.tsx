import { StepsItem } from '@/components/prompt-kit/steps'
import {
  appName,
  foldSteps,
  toolLabel,
  type RawStep,
  type ToolStep,
} from '@/features/catalyst/agent-tool-labels'
import { ToolIcon } from '@/features/catalyst/components/agent-page/ToolIcon'
import { Timer } from '@/lib/icons'

interface ReplyStepsProps {
  steps: RawStep[]
  /** "Thought for 12s", shown as the first line when known. */
  thought?: string
}

const ROW = 'flex items-center gap-2'

/** One tool in plain words: which app, a count for a repeat, and whether it failed. */
function stepText(step: ToolStep): string {
  const where = step.app ? ` (${appName(step.app)})` : ''
  const times = step.times > 1 ? `, ${String(step.times)} times` : ''
  return `${toolLabel(step.tool)}${where}${times}${step.ok ? '' : ' (did not work)'}`
}

/**
 * What the agent did for a reply, as the lines of a prompt-kit Steps list: how long
 * it thought, then one line per tool with its logo or icon. The same tool run several
 * times in a row is one line with a count.
 */
export function ReplySteps({ steps, thought }: ReplyStepsProps): JSX.Element {
  return (
    <>
      {thought && (
        <StepsItem className={ROW}>
          <span className="grid size-[18px] shrink-0 place-items-center text-[var(--cat-ink-3)]">
            <Timer size={13} strokeWidth={2} aria-hidden />
          </span>
          {thought}
        </StepsItem>
      )}
      {foldSteps(steps).map((step, index) => (
        <StepsItem key={`${step.tool}-${String(index)}`} className={ROW}>
          <ToolIcon step={step} />
          {stepText(step)}
        </StepsItem>
      ))}
    </>
  )
}
