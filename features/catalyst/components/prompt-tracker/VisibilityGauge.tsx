import { ChangeNote } from '@/features/catalyst/components/prompt-tracker/ChangeNote'
import { shortDate } from '@/features/catalyst/components/prompt-tracker/detail/overview/trend-chart-geometry'
import { sharePct, type ListChange } from '@/features/catalyst/prompt-list-trend'

/** Half circle from the left end to the right end. */
const ARC = 'M22 104A88 88 0 0 1 198 104'
const LENGTH = Math.PI * 88

interface VisibilityGaugeProps {
  mentions: number
  answers: number
  change: ListChange | null
}

function GaugeNote({
  mentions,
  change,
}: Omit<VisibilityGaugeProps, 'answers'>): JSX.Element | null {
  if (mentions === 0 && (!change || change.points === 0)) {
    return <>No AI response names you yet</>
  }
  if (!change) return null
  return (
    <>
      <ChangeNote value={change.points} unit="points" /> since {shortDate(change.since)}
    </>
  )
}

/** The grey half ring and the red part of it. */
function Arcs({ pct }: { pct: number }): JSX.Element {
  return (
    <g fill="none" strokeWidth={19}>
      <path d={ARC} stroke="var(--cat-track)" />
      {pct > 0 && (
        <path
          className="cat-arc"
          d={ARC}
          stroke="#e04a3d"
          strokeDasharray={`${(pct / 100) * LENGTH} ${LENGTH}`}
        />
      )}
    </g>
  )
}

/** AI visibility on a half circle: the share of AI answers that name you. */
export function VisibilityGauge({ mentions, answers, change }: VisibilityGaugeProps): JSX.Element {
  const pct = sharePct(mentions, answers)
  return (
    <div className="mt-2 flex flex-col items-center">
      <svg
        viewBox="0 0 220 118"
        className="w-full max-w-[220px]"
        role="img"
        aria-label={`AI visibility ${pct}%: ${mentions} of ${answers} AI responses name you`}
      >
        <Arcs pct={pct} />
        <text
          x={110}
          y={86}
          textAnchor="middle"
          fontSize={34}
          fontWeight={600}
          fill="var(--cat-ink)"
        >
          {pct}%
        </text>
        <text x={110} y={108} textAnchor="middle" fontSize={12.5} fill="var(--cat-ink-3)">
          {mentions} of {answers} responses
        </text>
      </svg>
      <p className="mt-3 min-h-5 text-center text-[12.5px] text-[var(--cat-ink-3)]">
        <GaugeNote mentions={mentions} change={change} />
      </p>
    </div>
  )
}
