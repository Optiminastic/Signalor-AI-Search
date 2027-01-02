import { resumableBrand, type BrandSnapshot, type ResumableBrand } from './resume-brand'

export interface EntrySnapshot extends BrandSnapshot {
  /** The brand list or the analyses could not be read. */
  lookupFailed: boolean
}

export type OnboardingEntry =
  | { kind: 'wait' }
  /** The account is set up already: its results are on the dashboard. */
  | { kind: 'dashboard' }
  /** One brand that was never analysed: carry on with it. */
  | { kind: 'resume'; brand: ResumableBrand }
  | { kind: 'start' }

/**
 * What opening onboarding should do for this account. Several sign-in paths land here
 * (Google on the sign-up page, a saved link), so the page itself has to notice an account
 * that is already set up instead of asking for everything again.
 */
export function onboardingEntry(brand: EntrySnapshot, isNewBrand: boolean): OnboardingEntry {
  if (isNewBrand || brand.lookupFailed) return { kind: 'start' }
  if (!brand.orgsResolved) return { kind: 'wait' }
  if (brand.projects.length === 0) return { kind: 'start' }
  if (brand.projects.length > 1) return { kind: 'dashboard' }
  if (!brand.runsResolved) return { kind: 'wait' }
  const resume = resumableBrand(brand, isNewBrand)
  return resume ? { kind: 'resume', brand: resume } : { kind: 'dashboard' }
}
