'use client'

import { useRouter } from 'next/navigation'

import { OFF_PAGE_ID } from '@/features/catalyst/components/actions/offpage-sites'
import { CitedSitesDialog } from '@/features/catalyst/components/cited-sites/CitedSitesDialog'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useCitedSites } from '@/hooks/useCitedSites'
import { useCitedSitesSeen } from '@/hooks/useCitedSitesSeen'

interface CitedSitesPopupProps {
  /** The brand's latest analysis; undefined while there is none (or on sample data). */
  slug: string | undefined
  brandSlug: string
}

/** Opens once for a brand, on the first Overview visit after its first analysis. */
export function CitedSitesPopup({ slug, brandSlug }: CitedSitesPopupProps): JSX.Element | null {
  const router = useRouter()
  const brandPath = useBrandPath()
  const { seen, markSeen } = useCitedSitesSeen(brandSlug)
  const summary = useCitedSites(seen ? undefined : slug)
  if (seen || !summary?.first_analysis || summary.total === 0) return null
  const seeAll = (): void => {
    markSeen()
    router.push(`${brandPath('actions')}#${OFF_PAGE_ID}`)
  }
  return <CitedSitesDialog summary={summary} onSeeAll={seeAll} onClose={markSeen} />
}
