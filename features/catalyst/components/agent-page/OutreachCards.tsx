'use client'

import { useEffect } from 'react'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { progressLine } from '@/features/catalyst/components/agent-page/outreach-cards'
import { OutreachCardRow } from '@/features/catalyst/components/agent-page/OutreachCardRow'
import { useOutreachCards } from '@/hooks/useOutreachCards'
import { DraftingCompass } from '@/lib/icons'

interface OutreachCardsProps {
  taskIds: number[]
  /** Called when the cards appear or change height, so the thread can keep them in view. */
  onGrow: () => void
}

/** The outreach drafts a reply started: a progress line, then one live card per site. */
export function OutreachCards({ taskIds, onGrow }: OutreachCardsProps): JSX.Element | null {
  const { orgSlug, setTab } = useAgentUi()
  const cards = useOutreachCards(orgSlug, taskIds)
  const shown = cards.length
  useEffect(() => {
    if (shown > 0) onGrow()
  }, [shown, onGrow])
  if (shown === 0) return null
  const progress = progressLine(cards)
  return (
    <div className="mt-3 flex flex-col gap-2">
      <p className="flex items-center gap-2 text-[12.5px] text-[var(--cat-ink-3)]">
        <DraftingCompass size={14} strokeWidth={1.8} aria-hidden className="shrink-0" />
        <span className={progress.working ? 'cat-agent-shimmer' : ''}>{progress.text}</span>
      </p>
      <ul className="divide-y divide-[var(--cat-border)] overflow-hidden rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)]">
        {cards.map(card => (
          <OutreachCardRow
            key={card.taskId}
            card={card}
            onOpenApprovals={() => setTab('approvals')}
          />
        ))}
      </ul>
    </div>
  )
}
