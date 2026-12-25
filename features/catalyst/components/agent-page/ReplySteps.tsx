import { StepsItem } from '@/components/prompt-kit/steps'
import { foldSteps, toolLabel, type ToolStep } from '@/features/catalyst/agent-tool-labels'

interface ReplyStepsProps {
  steps: { tool: string; ok: boolean }[]
  /** "Thought for 12s", shown as the first line when known. */
  thought?: string
}

/** One tool in plain words; a repeat carries its count, a failure says so. */
function stepText(step: ToolStep): string {
  const times = step.times > 1 ? `, ${String(step.times)} times` : ''
  return `${toolLabel(step.tool)}${times}${step.ok ? '' : ' (did not work)'}`
}

/**
 * What the agent did for a reply, as the lines of a prompt-kit Steps list: how long
 * it thought, then one line per tool. The same tool run several times in a row is
 * one line with a count.
 */
export function ReplySteps({ steps, thought }: ReplyStepsProps): JSX.Element {
  return (
    <>
      {thought && <StepsItem>{thought}</StepsItem>}
      {foldSteps(steps).map((step, index) => (
        <StepsItem key={`${step.tool}-${String(index)}`}>{stepText(step)}</StepsItem>
      ))}
    </>
  )
}
