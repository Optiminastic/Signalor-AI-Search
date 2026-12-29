import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { BRAND, competitorColor } from '@/features/catalyst/constants'
import { compactNumber } from '@/features/catalyst/signals/ai-mentions-view-model'
import type { AiMentionPlayer } from '@/lib/api/ai-mentions'

/** You against your competitors: share of AI mentions, brand first in brand red. */
export function ShareCard({ players }: { players: AiMentionPlayer[] }): JSX.Element {
  let rival = 0
  return (
    <section aria-label="Share of AI mentions" className={`${PLAN_CARD} flex flex-col gap-3 p-4`}>
      <div>
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Share of AI mentions</h3>
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          You and your tracked competitors, across ChatGPT and Google AI Overviews
        </p>
      </div>
      <Draw name="share">
        <ul className="flex flex-col gap-2.5">
          {players.map(p => {
            const color = p.is_brand ? BRAND : competitorColor(rival++)
            return (
              <li
                key={p.domain}
                className="grid grid-cols-[minmax(0,200px)_auto_56px_72px] items-center justify-start gap-4"
              >
                <span
                  className={`truncate text-[12.5px] ${p.is_brand ? 'font-semibold' : ''} text-[var(--cat-ink)]`}
                >
                  {p.domain}
                  {p.is_brand ? ' (you)' : ''}
                </span>
                <TickBar value={p.share ?? 0} ticks={22} showValue={false} color={color} />
                <span className="text-right text-[12.5px] font-medium text-[var(--cat-ink)] tabular-nums">
                  {p.share === null ? '-' : `${p.share}%`}
                </span>
                <span className="text-right text-[12px] text-[var(--cat-ink-3)] tabular-nums">
                  {compactNumber(p.mentions)}
                </span>
              </li>
            )
          })}
        </ul>
      </Draw>
    </section>
  )
}
