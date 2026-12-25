'use client'

import { useRouter } from 'next/navigation'

import { useBrandCapacity } from '@/hooks/useBrandCapacity'
import { routes } from '@/lib/routes'
import { clearWizardProgress } from '@/stores/useOnboardingWizardStore'

interface NewBrand {
  /** Open the brand setup from its first step. */
  start: () => void
  /** Why a brand can't be added now; undefined when it can. */
  blockedReason: string | undefined
}

/** Adding a brand, the same from every button: a fresh wizard, within the plan's brand limit. */
export function useNewBrand(): NewBrand {
  const router = useRouter()
  const { data: capacity } = useBrandCapacity()
  return {
    start: () => {
      // A new brand starts a fresh wizard, not an abandoned one from this tab.
      clearWizardProgress()
      router.push(routes.newBrand)
    },
    blockedReason:
      capacity && !capacity.canCreate ? 'You have used every brand slot on your plan.' : undefined,
  }
}
