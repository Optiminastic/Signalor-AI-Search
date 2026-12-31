'use client'

import { useOnboardingWizardStore } from '@/stores/useOnboardingWizardStore'

import { StepPicturePanel } from './step-picture-panel'
import { WIZARD_PICTURES } from './step-pictures'
import { PromptTable } from './step-tables'

/**
 * The right half of the wizard: the product, open on the page the step sets up, under the
 * brand's own name. The prompts page lists the brand's own prompts once they are written.
 */
export function WizardPicturePanel(): JSX.Element {
  const { step, companyName, prompts } = useOnboardingWizardStore()
  const picture = WIZARD_PICTURES[step]
  const ownPrompts = step === 'prompts' && prompts.length > 0
  return (
    <StepPicturePanel
      key={step}
      step={
        ownPrompts
          ? {
              ...picture,
              caption: 'Your prompts, checked on six AI engines.',
              picture: <PromptTable prompts={prompts} />,
            }
          : picture
      }
      brand={companyName || undefined}
      sample={!ownPrompts}
    />
  )
}
