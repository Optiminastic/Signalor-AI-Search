'use client'

import { useAgencyRole } from '@/hooks/useAgencyRole'
import { wizardSteps, type WizardStep } from '@/stores/useOnboardingWizardStore'

/** The steps this account goes through: agencies also connect Google Analytics. */
export function useWizardSteps(): WizardStep[] {
  return wizardSteps(useAgencyRole().isAgency)
}
