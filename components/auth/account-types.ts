import type { AccountType } from '@/stores/useOnboardingStore'

/** Brand and agency accounts need a company address, so personal mail is refused. */
export function needsWorkEmail(accountType: AccountType): boolean {
  return accountType === 'brand' || accountType === 'agency'
}

/** What the account type calls the organisation it belongs to. */
export const COMPANY_LABEL: Record<AccountType, string> = {
  individual: 'Company',
  brand: 'Company',
  agency: 'Agency',
}

/** Shown on the sign-up page when a Google sign-up used a personal address for brand or agency. */
export const WORK_EMAIL_REASON = 'work-email'

export function workEmailMessage(accountType: AccountType): string {
  const kind = accountType === 'agency' ? 'Agency' : 'Brand'
  return `${kind} accounts require a work email. Personal providers aren't allowed.`
}
