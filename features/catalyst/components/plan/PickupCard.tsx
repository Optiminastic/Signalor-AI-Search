import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import { evidenceText, sourceLabel } from '@/features/catalyst/plan/pickup-view-model'
import type { PickupWindow } from '@/features/catalyst/plan/plan-forecast'
import { shortDate } from '@/features/catalyst/plan/plan-view-model'
import type { Pickup, PickupBotGroup } from '@/lib/api/pickup'

interface PickupCardProps {
  window: PickupWindow
  data: Pickup | null
}

const CONFIDENCE: Record<PickupWindow['confidence'], { text: string; look: string }> = {
  measured: {
    text: 'Measured',
    look: 'bg-[#e7f6ec] text-[#15803d] dark:bg-[#15291d] dark:text-[#4ade80]',
  },
  partial: {
    text: 'Partly measured',
    look: 'bg-[#fef3c7] text-[#92400e] dark:bg-[#2b2210] dark:text-[#fbbf24]',
  },
  estimate: { text: 'Estimate', look: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
}

function groupCell(
  label: string,
  help: string,
  g: PickupBotGroup | undefined,
): Parameters<typeof StatCell>[0] {
  if (!g || g.hits_30d === 0) return { label, help, value: '-', footer: 'no visits in 30 days' }
  return {
    label,
    help,
    value: g.recrawl_days === null ? `${g.hits_30d}` : `every ${Math.round(g.recrawl_days)}d`,
    footer: `${g.hits_30d} visits in 30 days${g.last_hit ? ` · last ${shortDate(g.last_hit)}` : ''}`,
  }
}

/** Smart Forecast: the AI pickup window behind every impact date, and what it's measured from. */
export function PickupCard({ window, data }: PickupCardProps): JSX.Element {
  const badge = CONFIDENCE[window.confidence]
  const crawlSource = data ? sourceLabel(data.parts.crawl_wait.source) : ''
  const cells = [
    {
      label: 'AI pickup',
      help: 'Days from a deliverable going live to AI answers citing it: crawl wait plus citation lag. Every impact window uses this.',
      value: `${window.min}–${window.max}d`,
      footer: (
        <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${badge.look}`}>
          {badge.text}
        </span>
      ),
    },
    groupCell(
      'Answer engines recrawl',
      'ChatGPT search, Perplexity and Claude fetching your pages to answer questions now.',
      data?.bots.answer,
    ),
    groupCell(
      'Training crawlers recrawl',
      'GPTBot, ClaudeBot and others collecting pages for future models.',
      data?.bots.training,
    ),
  ]
  return (
    <section aria-label="AI pickup forecast" className={PLAN_CARD}>
      <div className="grid divide-[var(--cat-card-border)] sm:grid-cols-3 sm:divide-x">
        {cells.map(c => (
          <StatCell key={c.label} {...c} />
        ))}
      </div>
      <p className="border-t border-[var(--cat-card-border)] px-4 py-2.5 text-[12px] text-[var(--cat-ink-3)]">
        {evidenceText(data)}
        {window.detail ? ` · ${window.detail}` : ''}
        {crawlSource && window.confidence !== 'estimate' ? ` · crawl wait from ${crawlSource}` : ''}
      </p>
    </section>
  )
}
