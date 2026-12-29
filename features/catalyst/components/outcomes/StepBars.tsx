import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { formatValue } from '@/features/catalyst/signals/signals-view-model'

export interface Step {
  label: string
  value: number
  /** Optional note on the right, e.g. "41% of visits". */
  note?: string
}

interface StepBarsProps {
  title: string
  subtitle: string
  steps: Step[]
}

/** A small card of labelled tick meters, each scaled to the first step. */
export function StepBars({ title, subtitle, steps }: StepBarsProps): JSX.Element {
  const top = Math.max(1, steps[0]?.value ?? 1)
  return (
    <section aria-label={title} className={`${PLAN_CARD} flex flex-col gap-3 p-4`}>
      <div>
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">{title}</h3>
        <p className="text-[12px] text-[var(--cat-ink-3)]">{subtitle}</p>
      </div>
      <Draw name={title}>
        <ul className="flex flex-col gap-2.5">
          {steps.map(s => (
            <li key={s.label} className="grid grid-cols-[112px_1fr_auto] items-center gap-3">
              <span className="text-[12.5px] text-[var(--cat-ink-2)]">{s.label}</span>
              <TickBar value={(s.value / top) * 100} ticks={28} showValue={false} />
              <span className="text-right text-[12.5px] tabular-nums">
                <span className="font-semibold text-[var(--cat-ink)]">{formatValue(s.value)}</span>
                {s.note && <span className="ml-1.5 text-[var(--cat-ink-3)]">{s.note}</span>}
              </span>
            </li>
          ))}
        </ul>
      </Draw>
    </section>
  )
}
