'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { OFF_PAGE_ID, offpageSites } from '@/features/catalyst/components/actions/offpage-sites'
import { OffpageSites } from '@/features/catalyst/components/actions/OffpageSites'
import { AgentSectionPanel } from '@/features/catalyst/components/agent/AgentSectionPanel'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationGaps } from '@/hooks/useCitationGaps'
import { Globe } from '@/lib/icons'

interface OffpagePanelProps {
  /** How many of the plan's own off-page actions there are. */
  count: number
  /** Those actions' rows. */
  children?: ReactNode
}

/** The Off-page section of Actions: the sites AI cited, then the plan's other off-page work. */
export function OffpagePanel({ count, children }: OffpagePanelProps): JSX.Element | null {
  const { slug } = useActiveProject()
  // No live check here: it costs a search per site, and Citation Gaps already does it.
  const { data, isLoading } = useCitationGaps(slug, false)
  const sites = offpageSites(data?.targets ?? [])
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Opened from the popup: go straight to this section once its rows are in.
    if (isLoading || window.location.hash !== `#${OFF_PAGE_ID}`) return
    panel.current?.scrollIntoView({ block: 'start' })
  }, [isLoading])

  if (sites.length === 0 && count === 0) return null
  return (
    <div ref={panel} id={OFF_PAGE_ID}>
      <AgentSectionPanel icon={Globe} title="Off-page" count={count + sites.length}>
        {data && sites.length > 0 && <OffpageSites sites={sites} data={data} />}
        {children}
      </AgentSectionPanel>
    </div>
  )
}
