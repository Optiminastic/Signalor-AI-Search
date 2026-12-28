import { scoreColor } from '@/features/catalyst/visibility-data'

const SIZE = 20
const STROKE = 3
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface VisibilityRingProps {
  /** Share of AI answers that name the brand, 0 to 100. */
  value: number
}

/** A small ring filled to the prompt's visibility, with the figure beside it. */
export function VisibilityRing({ value }: VisibilityRingProps): JSX.Element {
  const pct = Math.min(100, Math.max(0, value))
  const color = scoreColor(pct)
  return (
    <span className="flex items-center gap-2">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${String(SIZE)} ${String(SIZE)}`}
        aria-hidden="true"
        className="shrink-0 -rotate-90"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-[var(--cat-track)]"
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={color}
          className="cat-arc"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${String((pct / 100) * CIRCUMFERENCE)} ${String(CIRCUMFERENCE)}`}
        />
      </svg>
      <span className="text-[13px] font-semibold text-[var(--cat-ink)] tabular-nums">{value}%</span>
    </span>
  )
}
