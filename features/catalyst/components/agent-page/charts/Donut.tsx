import { donutArcs, type Slice } from '@/features/catalyst/components/agent-page/charts/chart-model'

interface DonutProps {
  slices: Slice[]
  /** The big figure in the middle, and the words under it. */
  value: string
  caption: string
}

const SIZE = 160
const STROKE = 16
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R
/** A hairline gap between slices, in px along the ring. */
const GAP = 3
const CENTRE = SIZE / 2

/** A ring split by the slices' counts, with one figure in the middle. */
export function Donut({ slices, value, caption }: DonutProps): JSX.Element {
  return (
    <div className="relative size-[160px] shrink-0">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx={CENTRE}
          cy={CENTRE}
          r={R}
          fill="none"
          stroke="var(--cat-hover)"
          strokeWidth={STROKE}
        />
        {donutArcs(slices, CIRCUMFERENCE).map(arc => (
          <circle
            key={arc.key}
            cx={CENTRE}
            cy={CENTRE}
            r={R}
            fill="none"
            stroke={arc.color}
            strokeWidth={STROKE}
            strokeLinecap="butt"
            strokeDasharray={`${Math.max(arc.length - GAP, 0.5)} ${CIRCUMFERENCE}`}
            strokeDashoffset={-arc.start}
          />
        ))}
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <p className="text-[26px] leading-none font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-[var(--cat-ink-3)]">{caption}</p>
      </div>
    </div>
  )
}
