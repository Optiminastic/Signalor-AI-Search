/** Shared class recipes for the Plan tab's clean table view. */

/** Outline control, same height and look as the Overview's Export button. */
export const PLAN_OUTLINE_BUTTON =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 text-[13px] font-medium whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-50'

/** The table's header cells: light band, small muted label, thin column lines. */
export const PLAN_TH =
  'border-r border-[var(--cat-card-border)] bg-[var(--cat-hover)]/50 px-3 py-2.5 text-left text-[12px] font-medium whitespace-nowrap text-[var(--cat-ink-3)] last:border-r-0'

/** Body cells: compact, one line, thin column lines. */
export const PLAN_TD =
  'border-r border-[var(--cat-card-border)] px-3 py-2.5 text-[13px] whitespace-nowrap text-[var(--cat-ink)] last:border-r-0'

/** The rounded card the table and statistics sit in. */
export const PLAN_CARD =
  'overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]'

/** Inputs, selects and text areas in the Plan dialogs. */
export const PLAN_FIELD =
  'h-9 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] placeholder:text-[var(--cat-ink-3)] focus:border-[#e04a3d] focus:outline-none'
