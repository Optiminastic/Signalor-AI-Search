'use client'

import { StepPicturePanel } from '@/components/onboarding/step-picture-panel'
import { AUTH_PICTURES, type AuthPictureStep } from '@/components/onboarding/step-pictures'
import { useOnboardingStore, type AuthMode, type OnboardingStep } from '@/stores/useOnboardingStore'

/** The picture for the step the form is on. */
export function authPictureStep(step: OnboardingStep, mode: AuthMode): AuthPictureStep {
  if (step === 'otp-verify' || step === 'complete') return 'otp-verify'
  if (mode === 'sign-in') return 'welcome-back'
  if (step === 'org-details') return 'org-details'
  return step === 'auth-method' ? 'create-account' : 'account-type'
}

/** The right half of sign-up and sign-in: the product, following the form's step. */
export function AuthPicturePanel({ mode }: { mode: AuthMode }): JSX.Element {
  const step = useOnboardingStore(s => s.step)
  const agencyName = useOnboardingStore(s => s.companyName)
  const picture = authPictureStep(step, mode)
  // The Clients page belongs to the agency, so the sample brand cannot stand in for it.
  const brand = agencyName || (picture === 'org-details' ? 'Your agency' : undefined)
  return <StepPicturePanel key={picture} step={AUTH_PICTURES[picture]} brand={brand} />
}
