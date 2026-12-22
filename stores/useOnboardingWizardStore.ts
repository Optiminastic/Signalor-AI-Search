import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export type WizardStep =
  | 'company'
  | 'platform'
  | 'url'
  | 'profile'
  | 'install'
  | 'prompts'
  | 'analytics'
  | 'apps'
  | 'launch'

export type Platform = 'shopify' | 'wordpress' | 'webflow' | 'framer' | 'nextjs'

export const WIZARD_STEP_ORDER: WizardStep[] = [
  'company',
  'platform',
  'url',
  'profile',
  'install',
  'prompts',
  'analytics',
  'apps',
  'launch',
]

interface WizardState {
  step: WizardStep
  companyName: string
  platform: Platform
  siteUrl: string
  /** The single brand-as-project (backend Organization) created in the url step. */
  orgId: number | null
  prompts: string[]
  /** The website (siteKey) the prompts were written for, so another site's prompts are never reused. */
  promptsFor: string
  appInstalled: boolean
  analyticsConnected: boolean
}

interface WizardActions {
  setStep: (step: WizardStep) => void
  setCompanyName: (name: string) => void
  setPlatform: (platform: Platform) => void
  setSiteUrl: (url: string) => void
  setOrgId: (orgId: number | null) => void
  setPrompts: (prompts: string[]) => void
  setAppInstalled: (installed: boolean) => void
  setAnalyticsConnected: (connected: boolean) => void
  reset: () => void
}

const initialState: WizardState = {
  step: 'company',
  companyName: '',
  platform: 'shopify',
  siteUrl: '',
  orgId: null,
  prompts: [],
  promptsFor: '',
  appInstalled: false,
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
      setPlatform: platform => set({ platform }),
      // A different website makes the earlier prompts wrong: drop them so new ones are written.
      setSiteUrl: siteUrl =>
        set(
          siteKey(siteUrl) === siteKey(get().siteUrl)
            ? { siteUrl }
            : { siteUrl, prompts: [], promptsFor: '' },
        ),
      setOrgId: orgId => set({ orgId }),
      setPrompts: prompts => set({ prompts, promptsFor: siteKey(get().siteUrl) }),
      setAppInstalled: appInstalled => set({ appInstalled }),
      setAnalyticsConnected: analyticsConnected => set({ analyticsConnected }),
      reset: () => set(initialState),
    }),
    {
      name: WIZARD_STORAGE_KEY,
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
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
