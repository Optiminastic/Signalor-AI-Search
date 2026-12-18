import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'

import { resumableBrandUrl } from './resume-brand'

/**
 * Prefills the website step with the brand the person already started, so being
 * sent back into onboarding does not mean retyping it. Does nothing once they have
 * typed something, or when they are adding a new brand (?new=brand).
 */
export function useResumeBrandUrl(alreadyTyped: boolean, onResume: (url: string) => void): string {
  const brand = useActiveProject()
  const isNewBrand = useSearchParams().get('new') === 'brand'
  const resumeUrl = resumableBrandUrl(brand, isNewBrand)

  useEffect(() => {
    if (resumeUrl && !alreadyTyped) onResume(resumeUrl)
    // Only when the resumable address first appears; typing must never be overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeUrl])

  return resumeUrl
}
