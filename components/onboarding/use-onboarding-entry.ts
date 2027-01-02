import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { clearPendingAccountType } from '@/components/auth/pending-account-type'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { onboardingEntry, type OnboardingEntry } from './onboarding-entry'
import type { ResumableBrand } from './resume-brand'

/** Opens the wizard on the started brand, unless this tab is already further along with one. */
async function resumeBrand(brand: ResumableBrand): Promise<void> {
  await useOnboardingWizardStore.persist.rehydrate()
  const wizard = useOnboardingWizardStore.getState()
  if (wizard.orgId !== null) return
  wizard.setCompanyName(brand.name)
  wizard.setSiteUrl(brand.url)
  wizard.setOrgId(brand.id)
  wizard.setStep('profile')
}

/**
 * True once the wizard may be shown. An account that is already set up goes to its dashboard
 * instead. Decided once per visit: launching an analysis here must not count as "set up".
 */
export function useOnboardingEntry(newBrand: boolean): boolean {
  const router = useRouter()
  const { isPending } = useSession()
  const project = useActiveProject()
  const [decided, setDecided] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (decided) return
    const signedOut = !isPending && !project.email
    const entry: OnboardingEntry = signedOut
      ? { kind: 'start' }
      : onboardingEntry(project, newBrand)
    if (entry.kind === 'wait') return
    setDecided(true)
    // The type picked on the sign-up page is for a new account; it must not change this one's.
    if (entry.kind === 'dashboard' || entry.kind === 'resume') clearPendingAccountType()
    if (entry.kind === 'dashboard') router.replace(routes.dashboard)
    else if (entry.kind === 'resume') void resumeBrand(entry.brand).finally(() => setReady(true))
    else setReady(true)
  }, [decided, isPending, project, newBrand, router])

  return ready
}
