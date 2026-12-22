import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'

import { resumableBrand, type ResumableBrand } from './resume-brand'

/**
 * Finds the brand the person already started so the website step can prefill it
 * (being sent back into onboarding must not mean retyping it) and reuse it
 * instead of creating it again. Nothing once they have typed something, or when
 * they are adding a new brand (?new=brand).
 */
export function useResumeBrand(
  alreadyTyped: boolean,
  onResume: (url: string) => void,
): ResumableBrand | null {
  const brand = useActiveProject()
  const isNewBrand = useSearchParams().get('new') === 'brand'
  const resume = resumableBrand(brand, isNewBrand)
  const resumeUrl = resume?.url ?? ''

  useEffect(() => {
    if (resumeUrl && !alreadyTyped) onResume(resumeUrl)
    // Only when the resumable address first appears; typing must never be overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeUrl])

  return resume
}
