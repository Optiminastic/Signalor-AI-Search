'use client'

import { usePathname, useSearchParams } from 'next/navigation'

import type { OverviewContent } from '@/features/catalyst/components/overview/OverviewCards'
import { PhoneCitedSites } from '@/features/catalyst/components/phone/PhoneCitedSites'
import { PhoneFix } from '@/features/catalyst/components/phone/PhoneFix'
import { PhoneLeaderboard } from '@/features/catalyst/components/phone/PhoneLeaderboard'
import { PhoneMissing } from '@/features/catalyst/components/phone/PhoneMissing'
import { PhoneScore } from '@/features/catalyst/components/phone/PhoneScore'
import { PhoneTabs } from '@/features/catalyst/components/phone/PhoneTabs'
import { fixTotal } from '@/features/catalyst/phone-fixes'
import { phoneTab, type PhoneTab } from '@/features/catalyst/phone-score'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useFixes } from '@/hooks/useFixes'

interface PhoneCardsProps extends OverviewContent {
  brandSlug?: string
  /** Nothing is known yet (first load): every card shows its skeleton. */
  pending?: boolean
}

/** The tab on screen, kept in the address so that going back returns to it. */
function useTab(): [PhoneTab, (tab: PhoneTab) => void] {
  const pathname = usePathname()
  const tab = phoneTab(useSearchParams().get('show'))
  const pick = (next: PhoneTab): void => {
    window.history.replaceState(null, '', `${pathname}?show=${next}`)
    window.scrollTo(0, 0)
  }
  return [tab, pick]
}

/** The phone dashboard in three tabs: the score, the competitors, and what to fix. */
export function PhoneCards(props: PhoneCardsProps): JSX.Element {
  const { data, errors, slug, brandSlug = '', pending } = props
  const [tab, pick] = useTab()
  // The Site Audit can replace the ranking, so wait for it rather than show one and swap it.
  const trend = data.layoutReady ? data.trend : { ...data.trend, isLoading: true }
  const fixes = useFixes(slug).data
  const brandPath = useBrandPath()
  return (
    <>
      <PhoneTabs current={tab} problems={fixes && fixTotal(fixes)} onPick={pick} />
      {tab === 'score' && <PhoneScore kpis={data.kpis} slug={slug} pending={pending} />}
      {tab === 'competitors' && (
        <>
          <PhoneLeaderboard trend={trend} />
          <PhoneMissing slug={slug} />
          <p className="px-5 pt-1 text-center text-[14px] text-[var(--cat-ink-3)]">
            Add or remove competitors on desktop
          </p>
        </>
      )}
      {tab === 'fix' && <PhoneFix slug={slug} errors={errors} fixes={fixes} />}
      <PhoneCitedSites
        slug={slug}
        brandSlug={brandSlug}
        onSeeAll={() => {
          window.history.pushState(null, '', `${brandPath()}?show=off-page`)
          window.scrollTo(0, 0)
        }}
      />
    </>
  )
}
