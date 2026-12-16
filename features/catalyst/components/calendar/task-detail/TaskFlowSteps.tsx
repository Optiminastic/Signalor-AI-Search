import type { FlowStage } from '@/lib/api/agent-mode-task-flow'
import { Check, X } from '@/lib/icons'

interface TaskFlowStepsProps {
  stages: FlowStage[]
  /** What is happening at the current stage, in plain words. */
  note: string
  working: boolean
}

const DOT_DELAYS = [
  '[animation-delay:0ms]',
  '[animation-delay:150ms]',
  '[animation-delay:300ms]',
] as const

/** The current step's marker: a ping, a slowly turning dashed ring and a core while the agent works. */
function CurrentMark({ working }: { working: boolean }): JSX.Element {
  return (
    <span className="relative grid size-5 place-items-center">
      {working && (
        <>
          <span className="absolute inset-0 animate-ping rounded-full bg-[#e04a3d]/30" />
          <span className="cat-signal-spin-slow absolute -inset-[5px] rounded-full border-2 border-dashed border-[#e04a3d]/45" />
        </>
      )}
      <span className="absolute inset-0 rounded-full bg-[#e04a3d]/15" />
      <span className="relative size-2.5 rounded-full bg-[#e04a3d] shadow-[0_0_8px_#e04a3d]" />
    </span>
  )
}

function Mark({ state, working }: { state: FlowStage['state']; working: boolean }): JSX.Element {
  if (state === 'done') {
    return (
      <span className="cat-pop grid size-5 place-items-center rounded-full bg-[#15803d] dark:bg-[#22c55e]">
        <Check size={12} strokeWidth={3} className="text-white" aria-hidden />
      </span>
    )
  }
  if (state === 'failed') {
    return (
      <span className="grid size-5 place-items-center rounded-full bg-[#b42318]">
        <X size={12} strokeWidth={3} className="text-white" aria-hidden />
      </span>
    )
  }
  if (state === 'current') return <CurrentMark working={working} />
  return (
    <span className="size-5 rounded-full border-2 border-[var(--cat-control-border)] bg-[var(--cat-card)]" />
  )
}

/** The line down to the next step: green once done, streaming while the agent works, grey ahead. */
function Connector({
  state,
  working,
}: {
  state: FlowStage['state']
  working: boolean
}): JSX.Element {
  let look = 'bg-[var(--cat-control-border)]'
  if (state === 'done') look = 'bg-[#15803d]/60 dark:bg-[#22c55e]/60'
  else if (state === 'current' && working) look = 'cat-flow-stream'
  return <span aria-hidden className={`my-1 w-[2px] flex-1 rounded-full ${look}`} />
}

function StatePill({
  state,
  working,
}: {
  state: FlowStage['state']
  working: boolean
}): JSX.Element | null {
  if (state === 'failed') {
    return (
      <span className="shrink-0 rounded-full bg-[#fdecec] px-2.5 py-0.5 text-[12px] font-medium text-[#b42318] dark:bg-[#2d1414] dark:text-[#f87171]">
        Stopped
      </span>
    )
  }
  if (state !== 'current') return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e04a3d]/10 px-2.5 py-0.5 text-[12px] font-medium text-[#e04a3d]">
      {working ? 'In progress' : 'Current step'}
      {working && (
        <span aria-hidden className="flex items-end gap-[2px]">
          {DOT_DELAYS.map(delay => (
            <span
              key={delay}
              className={`cat-dot-bounce size-1 rounded-full bg-current ${delay}`}
            />
          ))}
        </span>
      )}
    </span>
  )
}

function labelTone(state: FlowStage['state']): string {
  if (state === 'current' || state === 'failed') return 'font-semibold text-[var(--cat-ink)]'
  if (state === 'done') return 'text-[var(--cat-ink)]'
  return 'text-[var(--cat-ink-2)]'
}

const STATE_WORD: Record<FlowStage['state'], string> = {
  done: 'done',
  current: 'current step',
  failed: 'stopped here',
  upcoming: 'not yet',
}

interface StepTextProps {
  stage: FlowStage
  note: string
  working: boolean
}

/** The step's words; the step being worked on sits on a tinted card with a scanning light. */
function StepText({ stage, note, working }: StepTextProps): JSX.Element {
  const active = stage.state === 'current' || stage.state === 'failed'
  const busy = active && working
  return (
    <span
      className={`relative flex min-w-0 flex-1 items-start justify-between gap-3 overflow-hidden ${
        busy ? '-mt-1.5 rounded-xl bg-[#e04a3d]/[0.06] px-3 py-1.5' : ''
      }`}
    >
      <span className="flex min-w-0 flex-col">
        <span className={`text-[13.5px] ${labelTone(stage.state)}`}>
          {busy ? 'Agent is working on this task…' : stage.label}
          <span className="sr-only">, {STATE_WORD[stage.state]}</span>
        </span>
        {active && note && (
          <span
            className={`mt-0.5 text-[12.5px] text-[var(--cat-ink-3)] ${busy ? 'cat-agent-shimmer' : ''}`}
          >
            {busy ? `${stage.label} · ${note}` : note}
          </span>
        )}
      </span>
      <StatePill state={stage.state} working={working} />
      {busy && (
        <span
          aria-hidden
          className="absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full"
        >
          <span className="cat-agent-scan block h-full w-full" />
        </span>
      )}
    </span>
  )
}

/** The task's journey, top to bottom; the current step says what is happening now. */
export function TaskFlowSteps({ stages, note, working }: TaskFlowStepsProps): JSX.Element {
  return (
    <ol className="flex flex-col">
      {stages.map((stage, index) => {
        const last = index === stages.length - 1
        return (
          <li key={stage.key} className="flex gap-3">
            <span className="flex flex-col items-center pt-0.5">
              <Mark state={stage.state} working={working} />
              {!last && <Connector state={stage.state} working={working} />}
            </span>
            <span className={`flex min-w-0 flex-1 ${last ? '' : 'pb-3.5'}`}>
              <StepText stage={stage} note={note} working={working} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
