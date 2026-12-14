'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { Brand } from '@/features/catalyst/brands-data'
import { withProtocol } from '@/hooks/useBrandSettings'
import { useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { launchAnalysis } from '@/services/onboarding.service'
import { useProjectStore } from '@/stores/useProjectStore'

export interface ReanalyseBrand {
  start: (url: string) => Promise<void>
  isStarting: boolean
  error: string
}

/**
 * Starts a fresh analysis of the brand's (new) website and opens the loading
 * screen, the same hand-off as onboarding's launch step.
 */
export function useReanalyseBrand(brand: Brand): ReanalyseBrand {
  const router = useRouter()
  const email = useSession().data?.user?.email ?? ''
  const setActiveOrgId = useProjectStore(s => s.setActiveOrgId)
  const [isStarting, setStarting] = useState(false)
  const [error, setError] = useState('')

  const start = async (url: string): Promise<void> => {
    setStarting(true)
    setError('')
    const result = await launchAnalysis({
      url: withProtocol(url),
      email,
      orgId: brand.id,
      brandName: brand.name,
    })
    if (!result.ok) {
      setError(result.error ?? 'Could not start the analysis. Try again.')
      setStarting(false)
      return
    }
    setActiveOrgId(brand.id)
    router.push(routes.loading)
  }

  return { start, isStarting, error }
}
