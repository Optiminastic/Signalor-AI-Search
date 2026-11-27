import type { StepState, TimelineStep } from '@/features/catalyst/plan/plan-view-model'

const DONE = '#16a34a'
const ESTIMATE = '#f59e0b'

/** The step's marker: filled when done, a dashed ring when estimated or not started. */
function Dot({ state }: { state: StepState }): JSX.Element {
  if (state === 'done') {
    return (
      <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: DONE }} />
    )
  }
  return (
    <span
      aria-hidden
      className="size-2.5 shrink-0 rounded-full border-[1.5px] border-dashed"
      style={{ borderColor: state === 'estimate' ? ESTIMATE : 'var(--cat-ink-3)' }}
    />
  )
}

/** Green for a good measured result, red for a bad one, plain ink otherwise. */
function toneFor(step: TimelineStep): string {
  if (step.emphasis === 'positive') return 'text-[#15803d] dark:text-[#4ade80]'
  if (step.emphasis === 'negative') return 'text-[#c13b2f] dark:text-[#f87171]'
  // Estimates and windows read quieter than things that actually happened.
  return step.state === 'done' ? 'text-[var(--cat-ink)]' : 'font-normal text-[var(--cat-ink-2)]'
}

/** A measured impact reads as a small badge, as in the wireframe. */
function isBadge(step: TimelineStep): boolean {
  return step.label === 'Impact' && step.state === 'done'
}

function Step({ step, last }: { step: TimelineStep; last: boolean }): JSX.Element {
  const tone = toneFor(step)
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <Dot state={step.state} />
        {!last && (
          <span
            aria-hidden
            className="h-0 flex-1 border-t-[1.5px]"
            style={{
              borderStyle: step.state === 'done' ? 'solid' : 'dashed',
              borderColor: step.state === 'done' ? DONE : 'var(--cat-border)',
            }}
          />
        )}
      </div>
      <span className="text-[11px] text-[var(--cat-ink-3)]">{step.label}</span>
      <span
        className={`w-fit text-[12px] font-medium whitespace-nowrap tabular-nums ${tone} ${
          isBadge(step)
            ? `rounded px-1.5 py-px ${step.emphasis === 'negative' ? 'bg-[#fdecea] dark:bg-[#2e1816]' : 'bg-[#e7f6ec] dark:bg-[#15291d]'}`
            : ''
        }`}
      >
        {step.value}
      </span>
    </div>
  )
}

/** Shared → Live → Impact, each with its date (or estimate) under a dot. */
export function ForecastTimeline({ steps }: { steps: TimelineStep[] }): JSX.Element {
  return (
    <div className="flex gap-3" aria-label={steps.map(s => `${s.label}: ${s.value}`).join(', ')}>
      {steps.map((step, i) => (
        <Step key={step.label} step={step} last={i === steps.length - 1} />
      ))}
    </div>
  )
}
