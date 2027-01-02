'use client'

import { useEffect, useState } from 'react'

import { suggestKeywords } from '@/services/onboarding.service'
import { keywordsMatchSite, useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

/** Suggests keywords once per website, and keeps the owner's edits after that. */
export function useSuggestedKeywords(): boolean {
  const { companyName, siteUrl, orgId, keywords, keywordsFor, setKeywords } =
    useOnboardingWizardStore()
  const fresh = keywordsMatchSite({ keywords, keywordsFor, siteUrl })
  const [loading, setLoading] = useState(!fresh)

  useEffect(() => {
    if (fresh) return
    let active = true
    void suggestKeywords({ brandName: companyName, brandUrl: siteUrl, orgId }).then(suggested => {
      if (!active) return
      setKeywords(suggested)
      setLoading(false)
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return loading
}
