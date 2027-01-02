'use client'

import { useEffect, useRef } from 'react'

import { TransitionLink } from '@/components/TransitionLink'
import {
  OFF_PAGE_ID,
  topOffpageSites,
  withoutListedSites,
} from '@/features/catalyst/components/actions/offpage-sites'
import { OffpageTable } from '@/features/catalyst/components/actions/OffpageTable'
import { OffpageTasks } from '@/features/catalyst/components/actions/OffpageTasks'
import { AgentSectionPanel } from '@/features/catalyst/components/agent/AgentSectionPanel'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCitationGaps } from '@/hooks/useCitationGaps'
import type { AgentAction } from '@/lib/api/agent'
import type { RequestAllowance } from '@/lib/api/backlink-requests'
import { Globe } from '@/lib/icons'

interface OffpagePanelProps {
  /** The plan's own off-page actions. */
  actions: AgentAction[]
}

/** Requests left this month, and the way to the full list. */
function PanelLinks({ allowance }: { allowance: RequestAllowance }): JSX.Element {
  const brandPath = useBrandPath()
  const left = Math.max(0, allowance.limit - allowance.used)
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
      {allowance.limit > 0 && `${left} of ${allowance.limit} requests left this month`}
      <TransitionLink
        href={`${brandPath('backlinks')}?tab=gaps`}
        className="font-medium text-[var(--cat-ink-2)] hover:text-[var(--cat-ink)]"
      >
        See all in Citation Gaps
      </TransitionLink>
    </span>
  )
}

/** The Off-page section of Actions: the top sites AI cited, then the plan's other off-page work. */
export function OffpagePanel({ actions }: OffpagePanelProps): JSX.Element | null {
  const { slug } = useActiveProject()
  // No live check here: it costs a search per site, and Citation Gaps already does it.
  const { data, isLoading } = useCitationGaps(slug, false)
  const cited = data?.targets ?? []
  const sites = topOffpageSites(cited)
  const tasks = withoutListedSites(actions, sites, cited)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Opened from the popup: go straight to this section once its rows are in.
    if (isLoading || window.location.hash !== `#${OFF_PAGE_ID}`) return
    panel.current?.scrollIntoView({ block: 'start' })
  }, [isLoading])

  if (sites.length === 0 && tasks.length === 0) return null
  return (
    <div ref={panel} id={OFF_PAGE_ID}>
      <AgentSectionPanel
        icon={Globe}
        title="Off-page"
        count={tasks.length + sites.length}
        hint={data && sites.length > 0 && <PanelLinks allowance={data.requests} />}
      >
        {data && sites.length > 0 && (
          <OffpageTable sites={sites} slug={slug} allowance={data.requests} />
        )}
        {tasks.length > 0 && <OffpageTasks tasks={tasks} />}
      </AgentSectionPanel>
    </div>
  )
}
