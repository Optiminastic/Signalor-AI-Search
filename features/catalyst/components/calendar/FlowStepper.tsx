import type { FlowStage } from '@/lib/api/agent-mode-task-flow'
import { Check, Loader2, X } from '@/lib/icons'

interface FlowStepperProps {
  stages: FlowStage[]
  /** What is happening at the current stage, in plain words. */
  note: string
  working: boolean
}

function Mark({ stage, working }: { stage: FlowStage; working: boolean }): JSX.Element {
  if (stage.state === 'done') {
    return (
      <span className="bg-success grid size-6 place-items-center rounded-full">
        <Check size={13} strokeWidth={3} className="text-white" aria-hidden />
      </span>
    )
  }
  if (stage.state === 'failed') {
    return (
      <span className="bg-destructive grid size-6 place-items-center rounded-full">
        <X size={13} strokeWidth={3} className="text-white" aria-hidden />
      </span>
    )
  }
  if (stage.state === 'current') {
    return working ? (
      <span className="grid size-6 place-items-center rounded-full bg-[#e04a3d]/10">
        <Loader2 size={14} className="animate-spin text-[#e04a3d]" aria-hidden />
      </span>
    ) : (
      <span className="grid size-6 place-items-center rounded-full border-2 border-[#e04a3d] bg-[var(--cat-card)]">
        <span className="size-2 rounded-full bg-[#e04a3d]" />
      </span>
    )
  }
  return (
    <span className="size-6 rounded-full border-2 border-[var(--cat-border)] bg-[var(--cat-card)]" />
  )
}

function labelClass(state: FlowStage['state']): string {
  if (state === 'current' || state === 'failed')
    return 'text-[13.5px] font-semibold text-[var(--cat-ink)]'
  if (state === 'done') return 'text-[13.5px] text-[var(--cat-ink)]'
  return 'text-[13.5px] text-[var(--cat-ink-3)]'
}

const STATE_WORD: Record<FlowStage['state'], string> = {
  done: 'done',
  current: 'in progress',
  failed: 'stopped here',
  upcoming: 'not yet',
}

/** The task's journey, top to bottom: done steps, where it is now (with why), and what's next. */
export function FlowStepper({ stages, note, working }: FlowStepperProps): JSX.Element {
  return (
    <ol className="flex flex-col">
      {stages.map((stage, index) => {
        const last = index === stages.length - 1
        const active = stage.state === 'current' || stage.state === 'failed'
        return (
          <li key={stage.key} className="flex gap-3">
            <span className="flex flex-col items-center">
              <Mark stage={stage} working={working} />
              {!last && (
                <span
                  aria-hidden
                  className={`my-1 w-0.5 flex-1 rounded ${stage.state === 'done' ? 'bg-success' : 'bg-[var(--cat-border)]'}`}
                />
              )}
            </span>
            <span className={`flex min-w-0 flex-col ${last ? '' : 'pb-4'}`}>
              <span className={labelClass(stage.state)}>
                {stage.label}
                <span className="sr-only">, {STATE_WORD[stage.state]}</span>
              </span>
              {active && note && (
                <span
                  className={`mt-0.5 text-[12.5px] text-[var(--cat-ink-2)] ${working ? 'cat-agent-shimmer' : ''}`}
                >
                  {note}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
