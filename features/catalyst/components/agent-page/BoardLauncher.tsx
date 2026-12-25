'use client'

import { Brain, CircleCheck, PanelRight } from 'lucide-react'

import { useAgentUi } from '@/features/catalyst/components/agent-page/AgentUiContext'
import { useAgentApprovals } from '@/hooks/useAgentApprovals'
import { useBoardBadges } from '@/hooks/useBoardBadges'

const BUTTON =
  'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)]/70 px-2.5 text-[12.5px] font-medium text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none'

/**
 * The ways out of the chat: the drafts waiting for the owner, the workspace
 * (everything else the agent tracks) and the brain (what the agent knows and
 * can do), each opening as a panel.
 */
export function BoardLauncher(): JSX.Element {
  const { orgSlug, setTab } = useAgentUi()
  const badges = useBoardBadges(orgSlug, useAgentApprovals(orgSlug))
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <button type="button" onClick={() => setTab('approvals')} className={BUTTON}>
        <CircleCheck size={15} strokeWidth={1.8} aria-hidden="true" />
        Approvals
        {badges.awaiting > 0 && (
          <span
            className="bg-primary-strong rounded-sm px-1.5 text-[10.5px] leading-[16px] font-semibold text-white tabular-nums"
            aria-label={`${String(badges.awaiting)} waiting for you`}
          >
            {badges.awaiting}
          </span>
        )}
      </button>
      <button type="button" onClick={() => setTab('overview')} className={BUTTON}>
        <PanelRight size={15} strokeWidth={1.8} aria-hidden="true" />
        Workspace
      </button>
      <button type="button" onClick={() => setTab('brain')} className={BUTTON}>
        <Brain size={15} strokeWidth={1.8} aria-hidden="true" />
        Brain
      </button>
    </div>
  )
}
