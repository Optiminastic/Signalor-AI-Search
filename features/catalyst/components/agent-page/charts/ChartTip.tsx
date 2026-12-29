interface ChartTipProps {
  title: string
  value: string
  color: string
  /** Where the tip points, as a share of the plot's width from 0 to 100. */
  left: number
}

const EDGE = 12
const FAR_EDGE = 88

/** Near an edge the tip hangs inwards, so it is never cut off by the card. */
function sideShift(left: number): string {
  if (left < EDGE) return '0%'
  if (left > FAR_EDGE) return '-100%'
  return '-50%'
}

/** The small card that follows the pointer over a chart: the day, then its figure. */
export function ChartTip({ title, value, color, left }: ChartTipProps): JSX.Element {
  const shift = sideShift(left)
  return (
    <div
      role="status"
      className="pointer-events-none absolute -top-2 z-10 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-2.5 py-1.5 whitespace-nowrap shadow-[0_4px_12px_rgba(16,24,40,.08)]"
      style={{ left: `${String(left)}%`, transform: `translate(${shift}, -100%)` }}
    >
      <p className="text-[10.5px] text-[var(--cat-ink-3)]">{title}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--cat-ink)] tabular-nums">
        <span aria-hidden className="size-2 rounded-sm" style={{ background: color }} />
        {value}
      </p>
    </div>
  )
}
