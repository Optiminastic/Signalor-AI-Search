import { verdict, type Verdict } from '@/features/catalyst/phone-score'

const SIZE = 46
const STROKE = 5
const RADIUS = (SIZE - STROKE) / 2
const ROUND = 2 * Math.PI * RADIUS
const COLORS: Record<Verdict, string> = { good: '#15803d', okay: '#c2640c', weak: '#dc2626' }

/** A score in a ring, in the colour of what it means. */
export function PhoneRing({ score }: { score: number | null }): JSX.Element {
  const circle = {
    cx: SIZE / 2,
    cy: SIZE / 2,
    r: RADIUS,
    fill: 'none',
    strokeWidth: STROKE,
    transform: `rotate(-90 ${SIZE / 2} ${SIZE / 2})`,
  }
  return (
    <span className="relative grid shrink-0 place-items-center">
      <svg width={SIZE} height={SIZE} aria-hidden>
        <circle {...circle} stroke="var(--cat-hover)" />
        {score !== null && score > 0 && (
          <circle
            {...circle}
            stroke={COLORS[verdict(score)]}
            strokeDasharray={`${(ROUND * score) / 100} ${ROUND}`}
          />
        )}
      </svg>
      <span className="absolute text-[14px] font-semibold tabular-nums">
        {score === null ? '-' : Math.round(score)}
      </span>
    </span>
  )
}
