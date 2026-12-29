'use client'

import { BacklinksTabs } from '@/features/catalyst/components/backlinks/BacklinksTabs'
import { CitationGapsPanel } from '@/features/catalyst/components/backlinks/CitationGapsPanel'
import { AnchorsExplorer } from '@/features/catalyst/components/backlinks/explorer/AnchorsExplorer'
import { BacklinksExplorer } from '@/features/catalyst/components/backlinks/explorer/BacklinksExplorer'
import { DomainsExplorer } from '@/features/catalyst/components/backlinks/explorer/DomainsExplorer'
import { PagesExplorer } from '@/features/catalyst/components/backlinks/explorer/PagesExplorer'
import { useBacklinkNav } from '@/features/catalyst/components/backlinks/explorer/useBacklinkNav'
import { FreeKitPanel } from '@/features/catalyst/components/backlinks/free-kit/FreeKitPanel'
import { MarketplacePanel } from '@/features/catalyst/components/backlinks/marketplace/MarketplacePanel'
import { CompareOverview } from '@/features/catalyst/components/backlinks/overview/CompareOverview'
import { DashHeader } from '@/features/catalyst/components/dash/DashStat'

const PANELS = {
  overview: CompareOverview,
  backlinks: BacklinksExplorer,
  anchors: AnchorsExplorer,
  domains: DomainsExplorer,
  pages: PagesExplorer,
  gaps: CitationGapsPanel,
  marketplace: MarketplacePanel,
  'free-kit': FreeKitPanel,
}

export function BacklinksView(): JSX.Element {
  const nav = useBacklinkNav()
  const Panel = PANELS[nav.tab]
  return (
    <div className="w-full">
      <DashHeader
        title="Backlinks"
        subtitle="Who links to you and your competitors, and how to get onto the sites AI cites."
      />
      <BacklinksTabs nav={nav} />
      <Panel />
    </div>
  )
}
