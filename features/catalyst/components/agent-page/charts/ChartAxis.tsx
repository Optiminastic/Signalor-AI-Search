import { axisNumber } from '@/features/catalyst/components/agent-page/charts/chart-format'

interface ChartAxisProps {
  /** The tick values from the top down, ending at 0. */
  ticks: number[]
}

/**
 * The quiet scaffold behind a chart: one dashed line per tick with its number on the
 * left. Sits absolutely inside a `relative` plot, under the bars or the line.
 */
export function ChartAxis({ ticks }: ChartAxisProps): JSX.Element {
  const last = ticks.length - 1
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
      {ticks.map((tick, index) => (
        <div key={tick} className="relative h-0">
          <span className="absolute right-full -translate-y-1/2 pr-2 font-mono text-[10px] text-[var(--cat-ink-3)] tabular-nums">
            {axisNumber(tick)}
          </span>
          <span
            className={`block border-t ${index === last ? 'border-[var(--cat-border)]' : 'border-dashed border-[var(--cat-border-soft)]'}`}
          />
        </div>
      ))}
    </div>
  )
}
