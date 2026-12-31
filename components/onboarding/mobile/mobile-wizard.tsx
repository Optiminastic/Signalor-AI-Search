'use client'

import { LayoutGroup, MotionConfig } from 'motion/react'

import { useOnboardingWizardStore, type WizardStep } from '@/stores/useOnboardingWizardStore'

import { MobileBrandSteps } from './mobile-brand-steps'
import { MobileCompanyStep } from './mobile-company-step'
import { MobileUrlStep } from './mobile-url-step'

interface MobileWizardProps {
  /** An existing user adding another brand. */
  newBrand: boolean
}

function CurrentStep({ step, newBrand }: { step: WizardStep; newBrand: boolean }): JSX.Element {
  if (step === 'company') return <MobileCompanyStep newBrand={newBrand} />
  if (step === 'url') return <MobileUrlStep newBrand={newBrand} />
  return <MobileBrandSteps step={step} />
}

/**
 * The onboarding on a phone: the same steps and saved answers as the desktop wizard, drawn as
 * one brand card that fills up. Google Analytics is left for the computer.
 */
export function MobileWizard({ newBrand }: MobileWizardProps): JSX.Element {
  const step = useOnboardingWizardStore(s => s.step)
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
      <LayoutGroup id="mobile-onboarding">
        <CurrentStep step={step} newBrand={newBrand} />
      </LayoutGroup>
    </MotionConfig>
  )
}
