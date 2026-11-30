import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell } from '@/features/catalyst/components/StatCell'
import {
  compactNumber,
  mentionsChange,
  shareChange,
} from '@/features/catalyst/signals/ai-mentions-view-model'
import type { AiMentionsLatest } from '@/lib/api/ai-mentions'

type Cell = Parameters<typeof StatCell>[0]

function summaryCells(latest: AiMentionsLatest): Cell[] {
  return [
    {
      label: 'AI mentions',
      help: 'How many AI answers (ChatGPT and Google AI Overviews) mention your site.',
      value: compactNumber(latest.mentions),
      footer: mentionsChange(latest) ?? 'first week measured',
    },
    {
      label: 'AI search volume',
      help: 'Monthly searches behind the questions whose answers mention you.',
      value: compactNumber(latest.ai_search_volume),
      footer: 'searches a month',
    },
    {
      label: 'Share of mentions',
      help: 'Your mentions as a share of yours plus your tracked competitors’.',
      value: latest.share === null ? '-' : `${latest.share}%`,
      footer:
        latest.share === null
          ? 'add competitors to compare'
          : (shareChange(latest) ?? 'vs your competitors'),
    },
    {
      label: 'Gap questions',
      help: 'Questions where competitors are named and you aren’t, biggest demand first.',
      value: String(latest.gap_questions.length),
      footer: 'to win next',
    },
  ]
}

/** Mentions, the demand behind them, share against competitors, and the gaps found. */
export function MentionsSummaryStrip({ latest }: { latest: AiMentionsLatest }): JSX.Element {
  const cells = summaryCells(latest)
  return (
    <section
      aria-label="AI mention totals"
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {cells.map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}
