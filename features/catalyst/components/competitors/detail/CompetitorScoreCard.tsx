import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { Delta } from '@/features/catalyst/components/Delta'
import { GaugeRing } from '@/features/catalyst/components/visibility/GaugeRing'
import { scoreColor, scoreStatus } from '@/features/catalyst/visibility-data'

interface CompetitorScoreCardProps {
  /** The rival's AI visibility (0-100), over the same answers as `myScore`. */
  score: number
  /** The signed-in brand's AI visibility, for the gap readout. */
  myScore: number
}

function GapRow({ diff }: { diff: number }): JSX.Element {
  if (diff === 0) {
    return <span className="text-[12px] text-[var(--cat-ink-3)]">Level with your brand</span>
  }
  return (
    <Delta positive={diff < 0}>
      {`${Math.abs(diff)} pts ${diff < 0 ? 'behind your brand' : 'ahead of your brand'}`}
    </Delta>
  )
}

/**
 * The competitor's AI visibility gauge, band and gap vs the user's own brand, both
 * over the same tracked answers. (The old "Relevance" row showed the analysis-time
 * copy of this same number under another name, so it was removed.)
 */
export function CompetitorScoreCard({ score, myScore }: CompetitorScoreCardProps): JSX.Element {
  const mine = Math.round(myScore)
  const color = scoreColor(score)
  return (
    <Card>
      <CardHead title="AI visibility" />
      <div className="mt-1 flex items-center gap-4">
        <GaugeRing value={score} size={92} stroke={8} color={color}>
          <span className="text-[22px] font-bold text-[var(--cat-ink)]">{score}</span>
        </GaugeRing>
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[14px] font-semibold" style={{ color }}>
            {scoreStatus(score)}
          </span>
          <span className="text-[12px] text-[var(--cat-ink-2)]">
            Your brand: <span className="font-semibold text-[var(--cat-ink)]">{mine}</span>
          </span>
          <GapRow diff={score - mine} />
        </div>
      </div>
    </Card>
  )
}
