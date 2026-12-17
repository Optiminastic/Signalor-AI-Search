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
  WIZARD_STEP_ORDER,
  type WizardStep,
} from '@/stores/useOnboardingWizardStore'

import { AnalyticsStep } from './analytics-step'
import { AppsStep } from './apps-step'
import { CompanyStep } from './company-step'
import { InstallStep } from './install-step'
import { LaunchStep } from './launch-step'
import { OnboardingMarketingPanel } from './onboarding-marketing-panel'
import { PlatformStep } from './platform-step'
import { ProfileStep } from './profile-step'
import { PromptsStep } from './prompts-step'
import { UrlStep } from './url-step'

const STEP_HEADER: Record<WizardStep, { title: string; description: string }> = {
  company: { title: 'Brand details', description: 'Tell us about your brand.' },
  platform: { title: "Where's your site built?", description: 'Pick your platform to connect.' },
  url: { title: 'Your website', description: 'Enter your site URL to start analysis.' },
  profile: { title: 'Brand profile', description: 'Check what we found about your brand.' },
  install: { title: 'Connect your site', description: 'Install SignalorAI to enable auto-fixes.' },
  prompts: { title: 'Prompts to track', description: "We'll watch how AI answers these." },
  analytics: { title: 'Connect analytics', description: 'Measure AI-driven traffic (optional).' },
  apps: {
    title: 'Connect your apps',
    description: 'Let the agent read from your tools (optional).',
  },
  launch: { title: 'Review & launch', description: 'Confirm and start your first analysis.' },
}

const STEP_COMPONENTS: Record<WizardStep, () => JSX.Element> = {
  company: CompanyStep,
  platform: PlatformStep,
  url: UrlStep,
  profile: ProfileStep,
  install: InstallStep,
  prompts: PromptsStep,
  analytics: AnalyticsStep,
  apps: AppsStep,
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

function WizardBody({ step, newBrand }: { step: WizardStep; newBrand: boolean }): JSX.Element {
  const stepIndex = Math.max(0, WIZARD_STEP_ORDER.indexOf(step))
  const { title, description } = STEP_HEADER[step]
  const StepComponent = STEP_COMPONENTS[step]

  return (
    <div>
      <div className="relative mb-5">
        <OnboardingStepper current={stepIndex + 1} total={WIZARD_STEP_ORDER.length} />
        <span className="absolute top-1/2 right-0 -translate-y-1/2 text-[11px] text-neutral-400 tabular-nums">
          {stepIndex + 1}/{WIZARD_STEP_ORDER.length}
        </span>
      </div>

      <div className="space-y-1.5">
        <h1 className="text-foreground text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-[13px] leading-relaxed font-light text-neutral-400">{description}</p>
      </div>

      <div className="mt-5">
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

  return (
    <AuthShell
      wide={wide}
      contentClassName={wide ? WIDE_CONTENT_CLASS : NARROW_CONTENT_CLASS}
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

function WizardFooter({ newBrand }: OnboardingWizardProps): JSX.Element {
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
