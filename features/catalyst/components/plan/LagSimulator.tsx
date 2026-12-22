import type { PillarLags } from '@/features/catalyst/plan/plan-types'

const MAX_DAYS = 60
const SLIDERS: { group: keyof PillarLags; label: string }[] = [
  { group: 'techSchema', label: 'Tech & Schema' },
  { group: 'content', label: 'Content' },
  { group: 'offPage', label: 'Off-Page' },
]

interface LagSimulatorProps {
  lags: PillarLags
  onChange: (lags: PillarLags) => void
  onReset: () => void
}

/** What-if sliders for each lag; forecasts follow live, nothing is saved. */
export function LagSimulator({ lags, onChange, onReset }: LagSimulatorProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border border-dashed border-[var(--cat-control-border)] bg-[var(--cat-card)] px-4 py-3.5">
      {SLIDERS.map(s => (
        <label key={s.group} className="flex min-w-[180px] flex-1 flex-col gap-1.5">
          <span className="flex justify-between text-[12px] text-[var(--cat-ink-2)]">
            {s.label}
            <span className="font-semibold text-[var(--cat-ink)] tabular-nums">
              {lags[s.group]}d
            </span>
          </span>
          <input
            type="range"
            min={0}
            max={MAX_DAYS}
            value={lags[s.group]}
            onChange={e => onChange({ ...lags, [s.group]: Number(e.target.value) })}
            className="accent-[#e04a3d]"
            aria-label={`${s.label} lag in days`}
          />
        </label>
      ))}
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={onReset}
          className="text-[12.5px] font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
        >
          Reset to learned lags
        </button>
        <span className="text-[11px] text-[var(--cat-ink-3)]">What-if only, nothing is saved</span>
      </div>
    </div>
  )
}
