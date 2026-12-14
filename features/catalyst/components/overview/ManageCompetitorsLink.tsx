'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { useBrandPath } from '@/hooks/useBrandPath'

/** Opens the Competitors page, where the brand adds or removes its competitors. */
export function ManageCompetitorsLink(): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <TransitionLink
      href={brandPath('competitors')}
      className="shrink-0 rounded-md px-2 py-1 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
    >
      Manage competitors
    </TransitionLink>
  )
}
