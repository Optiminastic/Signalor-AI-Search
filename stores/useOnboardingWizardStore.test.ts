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
  hasWizardProgress,
  useOnboardingWizardStore,
  WIZARD_STORAGE_KEY,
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
