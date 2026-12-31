import { wizardSteps, type WizardStep } from '@/stores/useOnboardingWizardStore'

/** Everyone gets the same six steps on a phone; agencies connect Google Analytics on a computer. */
export const PHONE_STEPS: WizardStep[] = wizardSteps(false)

/** A step saved on a computer as the phone step that stands for it. */
export function phoneStep(step: WizardStep): WizardStep {
  return PHONE_STEPS.includes(step) ? step : 'launch'
}

/** 1-based place of a step. */
export function phoneStepNumber(step: WizardStep): number {
  return PHONE_STEPS.indexOf(phoneStep(step)) + 1
}
