import { afterEach, describe, expect, it, vi } from 'vitest'

// Node test environment: give the store a tab storage before it is created.
vi.hoisted(() => {
  const data = new Map<string, string>()
  const storage = {
    getItem: (k: string): string | null => data.get(k) ?? null,
    setItem: (k: string, v: string): void => void data.set(k, v),
    removeItem: (k: string): void => void data.delete(k),
    clear: (): void => data.clear(),
  }
  Object.assign(globalThis, { sessionStorage: storage, window: { sessionStorage: storage } })
})

import {
  clearWizardProgress,
  currentStep,
  hasWizardProgress,
  keywordsMatchSite,
  promptsMatchSite,
  siteKey,
  useOnboardingWizardStore,
  WIZARD_STORAGE_KEY,
  wizardSteps,
} from '@/stores/useOnboardingWizardStore'

describe('onboarding wizard progress', () => {
  afterEach(() => {
    useOnboardingWizardStore.getState().reset()
    sessionStorage.clear()
  })

  it('saves progress for the tab and restores it', async () => {
    useOnboardingWizardStore.getState().setCompanyName('Moonly')
    useOnboardingWizardStore.getState().setStep('launch')
    expect(hasWizardProgress()).toBe(true)
    const saved = sessionStorage.getItem(WIZARD_STORAGE_KEY)
    useOnboardingWizardStore.setState({ step: 'company', companyName: '' })
    sessionStorage.setItem(WIZARD_STORAGE_KEY, saved ?? '')
    await useOnboardingWizardStore.persist.rehydrate()
    expect(useOnboardingWizardStore.getState().step).toBe('launch')
    expect(useOnboardingWizardStore.getState().companyName).toBe('Moonly')
  })

  it('forgets saved progress', () => {
    useOnboardingWizardStore.getState().setStep('prompts')
    clearWizardProgress()
    expect(hasWizardProgress()).toBe(false)
  })
})

describe('prompts belong to one website', () => {
  afterEach(() => {
    useOnboardingWizardStore.getState().reset()
    sessionStorage.clear()
  })

  it('reads one key per website however it is typed', () => {
    expect(siteKey('https://www.LTM.com/about?x=1')).toBe('ltm.com')
    expect(siteKey('ltm.com')).toBe('ltm.com')
  })

  it('drops the prompts when the website changes', () => {
    const store = useOnboardingWizardStore.getState()
    store.setSiteUrl('https://signalor.ai')
    store.setPrompts(['best AI visibility tools'])
    useOnboardingWizardStore.getState().setSiteUrl('https://www.ltm.com')
    expect(useOnboardingWizardStore.getState().prompts).toEqual([])
  })

  it('keeps them when only the spelling of the same website changes', () => {
    const store = useOnboardingWizardStore.getState()
    store.setSiteUrl('ltm.com')
    store.setPrompts(['q'])
    useOnboardingWizardStore.getState().setSiteUrl('https://www.ltm.com/')
    expect(useOnboardingWizardStore.getState().prompts).toEqual(['q'])
  })

  it('treats prompts saved before this check as another site', () => {
    expect(promptsMatchSite({ prompts: ['q'], promptsFor: '', siteUrl: 'ltm.com' })).toBe(false)
    expect(
      promptsMatchSite({ prompts: ['q'], promptsFor: 'ltm.com', siteUrl: 'https://ltm.com' }),
    ).toBe(true)
  })
})

describe('wizard steps', () => {
  it('asks only agencies to connect Google Analytics', () => {
    expect(wizardSteps(false)).toEqual([
      'company',
      'url',
      'profile',
      'prompts',
      'keywords',
      'launch',
    ])
    expect(wizardSteps(true)).toEqual([
      'company',
      'url',
      'profile',
      'prompts',
      'keywords',
      'analytics',
      'launch',
    ])
  })

  it('moves a tab saved on a removed step to the next one', async () => {
    expect(currentStep('platform')).toBe('url')
    expect(currentStep('install')).toBe('prompts')
    expect(currentStep('something else')).toBe('company')
    sessionStorage.setItem(
      WIZARD_STORAGE_KEY,
      JSON.stringify({ state: { step: 'apps', companyName: 'Moonly' }, version: 0 }),
    )
    await useOnboardingWizardStore.persist.rehydrate()
    expect(useOnboardingWizardStore.getState().step).toBe('launch')
    expect(useOnboardingWizardStore.getState().companyName).toBe('Moonly')
    sessionStorage.clear()
  })
})

describe('keywords belong to one website', () => {
  afterEach(() => {
    useOnboardingWizardStore.getState().reset()
    sessionStorage.clear()
  })

  it('drops the keywords when the website changes', () => {
    const store = useOnboardingWizardStore.getState()
    store.setSiteUrl('https://signalor.ai')
    store.setKeywords(['ai visibility tracking'])
    useOnboardingWizardStore.getState().setSiteUrl('https://www.ltm.com')
    expect(useOnboardingWizardStore.getState().keywords).toEqual([])
  })

  it('keeps them when only the spelling of the same website changes', () => {
    const store = useOnboardingWizardStore.getState()
    store.setSiteUrl('ltm.com')
    store.setKeywords(['it consulting'])
    useOnboardingWizardStore.getState().setSiteUrl('https://www.ltm.com/')
    expect(useOnboardingWizardStore.getState().keywords).toEqual(['it consulting'])
  })

  it('matches only keywords suggested for the website in the wizard', () => {
    const own = { keywords: ['k'], keywordsFor: 'ltm.com', siteUrl: 'https://ltm.com' }
    expect(keywordsMatchSite(own)).toBe(true)
    expect(keywordsMatchSite({ ...own, keywordsFor: '' })).toBe(false)
    expect(keywordsMatchSite({ ...own, keywords: [] })).toBe(false)
  })

  it('starts the keywords step after the prompts step', () => {
    expect(wizardSteps(false).indexOf('keywords')).toBe(wizardSteps(false).indexOf('prompts') + 1)
  })
})
