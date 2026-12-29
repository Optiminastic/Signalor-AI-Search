import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type WizardStep = 'company' | 'url' | 'profile' | 'prompts' | 'analytics' | 'launch'

const INDIVIDUAL_STEPS: WizardStep[] = ['company', 'url', 'profile', 'prompts', 'launch']
const AGENCY_STEPS: WizardStep[] = ['company', 'url', 'profile', 'prompts', 'analytics', 'launch']

/** The steps in order. Google Analytics is asked of agencies only; others connect it in Settings. */
export function wizardSteps(isAgency: boolean): WizardStep[] {
  return isAgency ? AGENCY_STEPS : INDIVIDUAL_STEPS
}

/** Steps removed on 28 Dec 2026 -> where a tab saved on one of them continues. */
const REMOVED_STEPS: Record<string, WizardStep> = {
  platform: 'url',
  install: 'prompts',
  apps: 'launch',
}

/** A saved step as one that still exists. */
export function currentStep(saved: string): WizardStep {
  return REMOVED_STEPS[saved] ?? (AGENCY_STEPS.find(step => step === saved) || 'company')
}

interface WizardState {
  step: WizardStep
  companyName: string
  siteUrl: string
  /** The single brand-as-project (backend Organization) created in the url step. */
  orgId: number | null
  prompts: string[]
  /** The website (siteKey) the prompts were written for, so another site's prompts are never reused. */
  promptsFor: string
  analyticsConnected: boolean
}

interface WizardActions {
  setStep: (step: WizardStep) => void
  setCompanyName: (name: string) => void
  setSiteUrl: (url: string) => void
  setOrgId: (orgId: number | null) => void
  setPrompts: (prompts: string[]) => void
  setAnalyticsConnected: (connected: boolean) => void
  reset: () => void
}

const initialState: WizardState = {
  step: 'company',
  companyName: '',
  siteUrl: '',
  orgId: null,
  prompts: [],
  promptsFor: '',
  analyticsConnected: false,
}

/** One key per website however it is typed: "https://www.LTM.com/" -> "ltm.com". */
export function siteKey(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .split(/[/?#]/)[0]
}

/** The saved prompts were written for the website currently in the wizard. */
export function promptsMatchSite(
  state: Pick<WizardState, 'prompts' | 'promptsFor' | 'siteUrl'>,
): boolean {
  return state.prompts.length > 0 && state.promptsFor === siteKey(state.siteUrl)
}

/** sessionStorage key for the wizard's progress (cleared on sign-out and after launch). */
export const WIZARD_STORAGE_KEY = 'signalor.onboarding.wizard'

/**
 * Wizard progress, kept for the browser tab so a refresh, Back, or a trip to
 * pricing/sign-in resumes where the user was instead of restarting at step 1.
 * `skipHydration`: the wizard rehydrates after mount, so server and client
 * render the same first frame.
 */
export const useOnboardingWizardStore = create<WizardState & WizardActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      setStep: step => set({ step }),
      setCompanyName: companyName => set({ companyName }),
      // A different website makes the earlier prompts wrong: drop them so new ones are written.
      setSiteUrl: siteUrl =>
        set(
          siteKey(siteUrl) === siteKey(get().siteUrl)
            ? { siteUrl }
            : { siteUrl, prompts: [], promptsFor: '' },
        ),
      setOrgId: orgId => set({ orgId }),
      setPrompts: prompts => set({ prompts, promptsFor: siteKey(get().siteUrl) }),
      setAnalyticsConnected: analyticsConnected => set({ analyticsConnected }),
      reset: () => set(initialState),
    }),
    {
      name: WIZARD_STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      merge: (saved, state) => {
        const progress = (saved ?? {}) as Partial<WizardState>
        return { ...state, ...progress, step: currentStep(progress.step ?? state.step) }
      },
    },
  ),
)

/** Forget this tab's saved progress (after launch, or when starting a new brand). */
export function clearWizardProgress(): void {
  void useOnboardingWizardStore.persist.clearStorage()
}

/** True when this tab has saved wizard progress to resume. */
export function hasWizardProgress(): boolean {
  try {
    return window.sessionStorage.getItem(WIZARD_STORAGE_KEY) !== null
  } catch {
    return false
  }
}
