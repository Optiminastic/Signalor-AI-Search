import { toolLabel } from '@/features/catalyst/agent-tool-labels'
import { Check, X } from '@/lib/icons'

interface ReplyStepsProps {
  steps: { tool: string; ok: boolean }[]
}

/** The tools behind a reply, in order, marked when one didn't work. */
export function ReplySteps({ steps }: ReplyStepsProps): JSX.Element {
  return (
    <ol className="ml-[7px] flex flex-col gap-1 border-l border-[var(--cat-border)] py-0.5 pl-[15px]">
      {steps.map((step, index) => (
        <li
          key={`${step.tool}-${String(index)}`}
          className="flex items-center gap-1.5 text-[12px] text-[var(--cat-ink-2)]"
        >
          {step.ok ? (
            <Check size={12} strokeWidth={2.4} aria-label="Done" className="text-success" />
          ) : (
            <X
              size={12}
              strokeWidth={2.4}
              aria-label="Didn’t work"
              className="text-[var(--cat-ink-3)]"
            />
          )}
          {toolLabel(step.tool)}
        </li>
      ))}
    </ol>
  )
}
