/**
 * The dashboard's buttons at the landing page's sizes, so the page and the product match.
 * Main: `.auth-cta-btn`, the gradient of the dashboard's PrimaryButton.
 * Quiet: its white control chip (see `control-styles.ts` in catalyst).
 */
const BASE =
  'inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

export const GET_PRIMARY_BUTTON = `${BASE} auth-cta-btn font-semibold`

export const GET_OUTLINE_BUTTON = `${BASE} border border-[var(--cat-control-border)] bg-card font-medium text-foreground shadow-xs transition-colors hover:bg-muted`

/** The size of the dashboard's own controls, for the menu bar. */
export const GET_CONTROL_SIZE = 'h-[34px] px-3.5 text-[13px]'
