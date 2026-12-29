'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { useActiveProject } from '@/hooks/useActiveProject'

/** Opens the brand's profile in Settings, where its competitors are listed. */
export function ManageCompetitorsLink(): JSX.Element {
  const { orgSlug } = useActiveProject()
  return (
    <TransitionLink
      href={orgSlug ? `/settings/brands/${orgSlug}` : '/settings/brands'}
      className="shrink-0 rounded-md px-2 py-1 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
    >
      Manage competitors
    </TransitionLink>
  )
}
