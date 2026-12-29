'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { AuthShell } from '@/components/auth/auth-shell'
import { OnboardingStepper } from '@/components/auth/onboarding-stepper'
import { usePersistPendingAccountType } from '@/components/auth/use-persist-pending-account-type'
import { routes } from '@/lib/routes'
import {
  hasWizardProgress,
  useOnboardingWizardStore,
  type WizardStep,
} from '@/stores/useOnboardingWizardStore'

import { AnalyticsStep } from './analytics-step'
import { CompanyStep } from './company-step'
import { KeywordsStep } from './keywords-step'
import { LaunchStep } from './launch-step'
import { OnboardingMarketingPanel } from './onboarding-marketing-panel'
import { ProfileStep } from './profile-step'
import { PromptsStep } from './prompts-step'
import { StepHeader } from './step-header'
import { UrlStep } from './url-step'
import { useWizardSteps } from './use-wizard-steps'

const STEP_HEADER: Record<WizardStep, { title: string; description: string } | null> = {
  company: { title: 'Brand details', description: 'Tell us about your brand.' },
  url: { title: 'Your website', description: 'Enter your site address to start the analysis.' },
  profile: { title: 'Brand profile', description: 'Check what we found about your brand.' },
  // The prompts step draws its own header, which holds the Add prompt button.
  prompts: null,
  keywords: {
    title: 'Keywords to track',
    description: 'The Google searches buyers use to find what you offer.',
  },
  analytics: { title: 'Connect analytics', description: 'Measure AI-driven traffic (optional).' },
  launch: { title: 'Review & launch', description: 'Confirm and start your first analysis.' },
}

const STEP_COMPONENTS: Record<WizardStep, () => JSX.Element> = {
  company: CompanyStep,
  url: UrlStep,
  profile: ProfileStep,
  prompts: PromptsStep,
  keywords: KeywordsStep,
  analytics: AnalyticsStep,
  launch: LaunchStep,
}

interface OnboardingWizardProps {
  /** An existing user adding another brand: same steps, a way back to Brands instead of sign-in. */
  newBrand?: boolean
}

/** Restores this tab's saved wizard progress after mount (or starts clean); true once done. */
function useWizardHydration(): boolean {
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {
    // Saved progress in this tab: resume it. None: start clean, as before.
    if (!hasWizardProgress()) {
      useOnboardingWizardStore.getState().reset()
      setHydrated(true)
      return
    }
    void Promise.resolve(useOnboardingWizardStore.persist.rehydrate()).then(() => setHydrated(true))
  }, [])
  return hydrated
}

const NARROW_CONTENT_CLASS = 'w-[420px]'
/** The brand profile has seven fields, so it gets the whole screen instead of the 420px column. */
const WIDE_CONTENT_CLASS = 'w-full max-w-[1200px]'
const WIDE_STEPS: readonly WizardStep[] = ['profile']
/** Prompts are whole questions: a wider column, with the image panel kept beside it. */
const ROOMY_CONTENT_CLASS = 'w-full max-w-[1116px]'
const ROOMY_STEPS: readonly WizardStep[] = ['prompts', 'keywords']

function contentClass(wide: boolean, roomy: boolean): string {
  if (wide) return WIDE_CONTENT_CLASS
  return roomy ? ROOMY_CONTENT_CLASS : NARROW_CONTENT_CLASS
}

function WizardBody({ step, newBrand }: { step: WizardStep; newBrand: boolean }): JSX.Element {
  const steps = useWizardSteps()
  const stepIndex = Math.max(0, steps.indexOf(step))
  const header = STEP_HEADER[step]
  const StepComponent = STEP_COMPONENTS[step]

  return (
    <div>
      <div className="relative mb-5">
        <OnboardingStepper current={stepIndex + 1} total={steps.length} />
        <span className="absolute top-1/2 right-0 -translate-y-1/2 text-[11px] text-neutral-400 tabular-nums">
          {stepIndex + 1}/{steps.length}
        </span>
      </div>

      {header && <StepHeader {...header} />}

      <div className={header ? 'mt-5' : ''}>
        <StepComponent />
      </div>

      <WizardFooter newBrand={newBrand} />
    </div>
  )
}

/** Post-signup product onboarding wizard (company → … → launch), also used for each new brand. */
export function OnboardingWizard({ newBrand = false }: OnboardingWizardProps): JSX.Element {
  const step = useOnboardingWizardStore(s => s.step)

  // Persist the account type carried through a Google OAuth redirect (if any).
  usePersistPendingAccountType()

  const hydrated = useWizardHydration()
  const wide = hydrated && WIDE_STEPS.includes(step)
  const roomy = hydrated && ROOMY_STEPS.includes(step)

  return (
    <AuthShell
      wide={wide}
      roomy={roomy}
      contentClassName={contentClass(wide, roomy)}
      rightPanel={<OnboardingMarketingPanel />}
    >
      {hydrated ? (
        <WizardBody step={step} newBrand={newBrand} />
      ) : (
        <div className="min-h-[420px]" aria-busy="true" />
      )}
    </AuthShell>
  )
}

const FOOTER_LINK =
  'text-foreground hover:decoration-foreground font-medium underline decoration-neutral-300 underline-offset-2'

/**
 * Adding a brand can only be called off before it is created, which the website step does.
 * After that, leaving would keep an empty brand, so there is just the step's own Back.
 */
function WizardFooter({ newBrand }: OnboardingWizardProps): JSX.Element | null {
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
