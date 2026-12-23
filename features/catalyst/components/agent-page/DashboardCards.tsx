'use client'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import {
  cardsToShow,
  dashboardHref,
} from '@/features/catalyst/components/agent-page/dashboard-cards'
import { DashboardListCard } from '@/features/catalyst/components/agent-page/DashboardListCard'
import { DashboardMetricsCard } from '@/features/catalyst/components/agent-page/DashboardMetricsCard'
import type { DashboardCard } from '@/lib/api/agent-mode-cards'

interface DashboardCardsProps {
  cards: DashboardCard[]
}

/** What the Agent read from the dashboard for this reply, as cards that link to each page. */
export function DashboardCards({ cards }: DashboardCardsProps): JSX.Element | null {
  const { orgSlug } = useAgentUi()
  const shown = cardsToShow(cards)
  if (shown.length === 0) return null
  return (
    <div className="mt-3 flex flex-col gap-2.5">
      {shown.map(card => {
        const href = dashboardHref(orgSlug, card.page)
        return card.kind === 'metrics' ? (
          <DashboardMetricsCard key={card.area} card={card} href={href} />
        ) : (
          <DashboardListCard key={card.area} card={card} orgSlug={orgSlug} href={href} />
        )
      })}
    </div>
  )
}
