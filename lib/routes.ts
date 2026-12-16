/**
 * Central route table. Keep all app paths here so links/redirects stay in sync.
 */
export const routes = {
  home: '/',
  signIn: '/sign-in',
  signUp: '/sign-up',
  onboarding: '/onboarding',
  /** The same brand steps as signup, for adding another brand from the dashboard. */
  newBrand: '/onboarding?new=brand',
  pricing: '/pricing',
  loading: '/loading',
  dashboard: '/dashboard',
  brands: '/dashboard/brands',
  /** Signalor staff only: every customer's brands, opened read-only. */
  customers: '/dashboard/customers',
  customerActivity: '/dashboard/customers/activity',
} as const
