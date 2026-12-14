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
} as const
