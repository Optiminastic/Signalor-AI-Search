'use client'

import Link from 'next/link'

import { routes } from '@/lib/routes'
import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

const FOOTER_LINK =
  'text-foreground hover:decoration-foreground font-medium underline decoration-neutral-300 underline-offset-2'

/**
 * Adding a brand can only be called off before it is created, which the website step does.
 * After that, leaving would keep an empty brand, so there is just the step's own Back.
 */
export function WizardFooter({ newBrand }: { newBrand: boolean }): JSX.Element | null {
  const { step, orgId } = useOnboardingWizardStore()
  if (newBrand && (step !== 'company' || orgId !== null)) return null
  if (newBrand) {
    return (
      <p className="mt-6 text-center text-xs text-neutral-500">
        Changed your mind?{' '}
        <Link href={routes.brands} className={FOOTER_LINK}>
          Back to brands
        </Link>
      </p>
    )
  }
  return (
    <p className="mt-6 text-center text-xs text-neutral-500">
      Different account?{' '}
      <Link href={routes.signIn} className={FOOTER_LINK}>
        Sign in
      </Link>
    </p>
  )
}
