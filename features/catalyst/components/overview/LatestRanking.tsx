import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import type { RankedPlayer } from '@/hooks/useCompetitorTrend'

const SHOWN = 6

/** Before there's a trend: today's ranking of the brand and its competitors. */
export function LatestRanking({ players }: { players: RankedPlayer[] }): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] text-[var(--cat-ink-3)]">
        Your trend starts after your next analysis. For now, here is where everyone stands.
      </p>
      <ol className="flex flex-col divide-y divide-[var(--cat-border)]">
        {players.slice(0, SHOWN).map((p, i) => (
          <li key={`${p.name}-${i}`} className="flex items-center gap-3 py-2.5">
            <span className="w-4 text-[12px] text-[var(--cat-ink-3)] tabular-nums">{i + 1}</span>
            <span className="flex-1 truncate text-[13.5px] text-[var(--cat-ink)]">
              {p.name}
              {p.isBrand && <span className="ml-1.5 text-[11px] text-[var(--cat-ink-3)]">You</span>}
            </span>
            <TickBar value={Math.round(p.visibility)} ticks={20} />
          </li>
        ))}
      </ol>
    </div>
  )
}
