import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import { StatCell, type StatCellProps } from '@/features/catalyst/components/StatCell'
import type { CommunitySummary } from '@/lib/api/agent-mode-community'

interface CommunityStatsProps {
  summary: CommunitySummary
  platformLabel: string
}

function cells(summary: CommunitySummary, platformLabel: string): StatCellProps[] {
  return [
    {
      label: 'Cited by AI',
      help: `${platformLabel} threads that ChatGPT, Perplexity, Gemini and others cited when answering your tracked prompts.`,
      value: String(summary.citedThreads),
      footer: 'threads in AI answers',
    },
    {
      label: 'Discussed',
      help: `${platformLabel} threads Google returns for your tracked prompts in the latest weekly search.`,
      value: String(summary.discussedThreads),
      footer: 'threads for your prompts',
    },
    {
      label: 'Mention you',
      help: 'Threads whose title or snippet names your brand or links to your site.',
      value: String(summary.brandThreads),
      footer: 'from titles and snippets',
    },
    {
      label: 'Mention competitors',
      help: 'Threads whose title or snippet names one of your competitors.',
      value: String(summary.competitorThreads),
      footer: 'from titles and snippets',
    },
  ]
}

/** The four totals at the top of a Social page. Counted by the backend, never estimated. */
export function CommunityStats({ summary, platformLabel }: CommunityStatsProps): JSX.Element {
  return (
    <section
      aria-label={`${platformLabel} totals`}
      className={`${PLAN_CARD} grid divide-[var(--cat-card-border)] sm:grid-cols-2 sm:divide-x xl:grid-cols-4`}
    >
      {cells(summary, platformLabel).map(c => (
        <StatCell key={c.label} {...c} />
      ))}
    </section>
  )
}
