import { share, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'

interface LegendProps {
  slices: Slice[]
  /** Two columns when the legend sits under a wide chart. */
  columns?: 1 | 2
}

/** One row per slice: its colour, its name, its count and its share of the whole. */
export function Legend({ slices, columns = 1 }: LegendProps): JSX.Element {
  return (
    <ul className={`grid gap-x-8 ${columns === 2 ? 'sm:grid-cols-2' : ''}`}>
      {slices.map(slice => (
        <li
          key={slice.key}
          className="flex items-center gap-2 border-b border-[var(--cat-border-soft)] py-1.5 text-[12.5px] last:border-b-0"
        >
          <span
            aria-hidden
            className="size-2.5 shrink-0 rounded-sm"
            style={{ background: slice.color }}
          />
          <span className="min-w-0 flex-1 truncate text-[var(--cat-ink-2)]">{slice.label}</span>
          <span className="font-semibold text-[var(--cat-ink)] tabular-nums">{slice.count}</span>
          <span className="w-9 text-right font-mono text-[11px] text-[var(--cat-ink-3)] tabular-nums">
            {share(slice, slices)}%
          </span>
        </li>
      ))}
    </ul>
  )
}
