'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { CONTROL_CHIP } from '@/features/catalyst/components/control-styles'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { PLATFORM_META } from '@/features/catalyst/components/socials/community/platform-meta'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCommunityRefresh } from '@/hooks/useCommunity'
import type { CommunityPlatform } from '@/lib/api/agent-mode-community'
import { MessageCircle, RefreshCw } from '@/lib/icons'

interface CommunityHeaderProps {
  platform: CommunityPlatform
  orgSlug: string
  checkedAt: string | null
  agentMode: boolean
}

const STATUS = 'text-[12px] text-[var(--cat-ink-3)]'

function checkedLabel(checkedAt: string | null): string {
  if (!checkedAt) return 'Not searched yet'
  const day = new Date(checkedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
  return `Searched ${day}`
}

/** With Agent mode: last search date + "Search again". Without: what's shown, and how to add the search. */
function HeaderActions({
  orgSlug,
  checkedAt,
  agentMode,
}: Omit<CommunityHeaderProps, 'platform'>): JSX.Element {
  const brandPath = useBrandPath()
  const { refresh, refreshing, refreshError } = useCommunityRefresh(orgSlug)
  if (!agentMode) {
    return (
      <div className="ml-auto flex items-center gap-3">
        <span className={STATUS}>From your latest analysis</span>
        <TransitionLink href={brandPath('agent-mode')} className={CONTROL_CHIP}>
          Turn on Agent mode to search weekly
        </TransitionLink>
      </div>
    )
  }
  return (
    <div className="ml-auto flex items-center gap-3">
      <span className={STATUS}>{refreshError ?? checkedLabel(checkedAt)}</span>
      <PrimaryButton icon={RefreshCw} onClick={refresh} disabled={refreshing}>
        {refreshing ? 'Searching…' : 'Search again'}
      </PrimaryButton>
    </div>
  )
}

/** Platform badge and title, then the actions that fit whether Agent mode is on. */
export function CommunityHeader({ platform, ...actions }: CommunityHeaderProps): JSX.Element {
  const meta = PLATFORM_META[platform]
  return (
    <div className="cat-rise flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--cat-border)] pb-4">
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-md text-white"
        style={{ background: meta.color }}
      >
        <MessageCircle size={20} strokeWidth={2.2} />
      </span>
      <div className="min-w-0">
        <h2 className="text-[16px] font-bold tracking-tight text-[var(--cat-ink)]">
          {meta.label} insights
        </h2>
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          The {meta.label} threads AI engines cite for your prompts, and where your category is
          discussed.
        </p>
      </div>
      <HeaderActions {...actions} />
    </div>
  )
}
