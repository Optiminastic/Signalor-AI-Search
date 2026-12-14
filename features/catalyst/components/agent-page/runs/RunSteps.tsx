'use client'

import { stepSentence, stopReasonText } from '@/features/catalyst/agent-runs'
import { MUTED_TEXT } from '@/features/catalyst/components/agent-page/approvals/approval-styles'
import { useAgentRunDetail } from '@/hooks/useAgentRuns'
import type { AgentRunStep } from '@/lib/api/agent-mode-runs'
import { Check, X } from '@/lib/icons'

interface RunStepsProps {
  orgSlug: string
  runId: number
}

function StepMark({ step }: { step: AgentRunStep }): JSX.Element {
  if (step.verdict === 'ran') {
    return (
      <Check
        size={13}
        strokeWidth={2.4}
        aria-label="Done"
        className="text-[#15803d] dark:text-[#4ade80]"
      />
    )
  }
  return <X size={13} strokeWidth={2.4} aria-label="Refused" className="text-[var(--cat-ink-3)]" />
}

/** Everything one run did, step by step, with its summary and why it ended. */
export function RunSteps({ orgSlug, runId }: RunStepsProps): JSX.Element {
  const { run, isLoading, loadError } = useAgentRunDetail(orgSlug, runId)
  if (isLoading) return <p className={MUTED_TEXT}>Loading the steps…</p>
  if (loadError || !run)
    return <p className={MUTED_TEXT}>{loadError ?? 'Couldn’t load this run.'}</p>
  const stopText = stopReasonText(run)
  return (
    <div className="flex flex-col gap-2">
      {run.summary && <p className="text-[13px] text-[var(--cat-ink)]">{run.summary}</p>}
      {stopText && <p className={MUTED_TEXT}>{stopText}</p>}
      {run.stepRows.length === 0 ? (
        <p className={MUTED_TEXT}>No steps yet.</p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {run.stepRows.map(step => (
            <li
              key={step.index}
              className="flex items-start gap-2 text-[12.5px] text-[var(--cat-ink-2)]"
            >
              <span className="mt-[3px] shrink-0">
                <StepMark step={step} />
              </span>
              <span className={step.verdict === 'ran' ? '' : 'text-[var(--cat-ink-3)]'}>
                {stepSentence(step)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
