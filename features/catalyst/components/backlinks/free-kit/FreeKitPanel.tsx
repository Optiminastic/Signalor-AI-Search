'use client'

import { FREE_KIT } from '@/features/catalyst/components/backlinks/free-kit/free-kit-data'
import { kitProgress } from '@/features/catalyst/components/backlinks/free-kit/free-kit-progress'
import { FreeKitSiteCard } from '@/features/catalyst/components/backlinks/free-kit/FreeKitSiteCard'
import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useKitTicks } from '@/hooks/useKitTicks'

/**
 * The free foundation kit: nine profiles that cost nothing, each as a checklist.
 * They cost no credits and sit before any paid placement, because a brand with no
 * profiles gives AI engines little to check it against.
 */
export function FreeKitPanel(): JSX.Element {
  const { slug } = useActiveProject()
  const [ticks, toggle] = useKitTicks(slug)
  const { sitesDone, percent } = kitProgress(FREE_KIT, ticks)
  return (
    <Card>
      <CardHead title="Free foundation kit" />
      <p className="mb-3 text-[13px] text-[var(--cat-ink-2)]">
        Claim these profiles yourself. They are free, they take about ten minutes each, and they
        give AI engines and buyers more places to check who you are. Your ticks are saved in this
        browser.
      </p>
      <div className="mb-4 flex items-center gap-3">
        <TickBar value={percent} showValue={false} />
        <span className="text-[12.5px] font-medium text-[var(--cat-ink-2)] tabular-nums">
          {sitesDone} of {FREE_KIT.length} profiles done
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {FREE_KIT.map(site => (
          <FreeKitSiteCard key={site.id} site={site} ticks={ticks} onToggle={toggle} />
        ))}
      </ul>
    </Card>
  )
}
