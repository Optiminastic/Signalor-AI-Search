'use client'

import { useState } from 'react'

import {
  BacklinksTabs,
  type BacklinkTab,
} from '@/features/catalyst/components/backlinks/BacklinksTabs'
import { CitationGapsPanel } from '@/features/catalyst/components/backlinks/CitationGapsPanel'
import { MarketplacePanel } from '@/features/catalyst/components/backlinks/marketplace/MarketplacePanel'
import { ProfilePanel } from '@/features/catalyst/components/backlinks/profile/ProfilePanel'
import { DashHeader } from '@/features/catalyst/components/dash/DashStat'

export function BacklinksView(): JSX.Element {
  const [tab, setTab] = useState<BacklinkTab>('profile')

  return (
    <div className="w-full">
      <DashHeader
        title="Backlinks"
        subtitle="See who links to you and your competitors, and get onto the sites AI cites."
      />
      <BacklinksTabs active={tab} onChange={setTab} />
      {tab === 'profile' && <ProfilePanel />}
      {tab === 'gaps' && <CitationGapsPanel />}
      {tab === 'marketplace' && <MarketplacePanel />}
    </div>
  )
}
