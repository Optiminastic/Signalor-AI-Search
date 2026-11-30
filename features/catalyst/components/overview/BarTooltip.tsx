import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import type { PlayerSeries } from '@/features/catalyst/overview-metrics'

interface BarTooltipProps {
  /** The analysis date. */
  label: string
  series: PlayerSeries[]
  index: number
  /** Left edge in px, next to the active bar. */
  left: number
  /** Flip to the bar's left side (near the chart's right edge). */
  flip: boolean
}

function format(value: number | undefined): string {
  if (value === undefined) return '-'
  return `${value < 10 ? value.toFixed(1).replace(/\.0$/, '') : Math.round(value)}%`
}

const LOGO = 14

/** The readout beside the active bar: each brand's colour, logo and value, top of the stack first. */
export function BarTooltip({ label, series, index, left, flip }: BarTooltipProps): JSX.Element {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute top-3 z-10 min-w-[176px] rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-3 py-2.5 text-[var(--cat-ink)] shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
      style={{ left, transform: flip ? 'translateX(calc(-100% - 14px))' : 'translateX(14px)' }}
    >
      <p className="mb-2 text-[11px] text-[var(--cat-ink-3)]">{label}</p>
      <ul className="flex flex-col gap-1.5">
        {[...series].reverse().map(s => (
          <li key={s.key} className="flex items-center gap-2 text-[12px]">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: s.color }}
            />
            <BrandFavicon domain={s.domain} name={s.label} color={s.color} size={LOGO} />
            <span className="flex-1 truncate text-[var(--cat-ink-2)]">
              {s.label}
              {s.isBrand && <span className="ml-1 text-[var(--cat-ink-3)]">(you)</span>}
            </span>
            <span className="font-semibold tabular-nums">{format(s.points[index])}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
