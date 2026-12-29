/** Buttons, fields and table cells shared by every Settings page. */

const BUTTON =
  'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-[12.5px] ' +
  'font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-60'

export const OUTLINE_BUTTON =
  `${BUTTON} border border-[var(--cat-control-border)] bg-[var(--cat-card)] ` +
  'text-[var(--cat-ink)] hover:bg-[var(--cat-hover)]'
export const SOLID_BUTTON = `${BUTTON} bg-[var(--cat-ink)] text-[var(--cat-card)] hover:opacity-90`
export const DANGER_BUTTON =
  `${BUTTON} border border-[rgba(179,38,30,0.35)] bg-[var(--cat-card)] ` +
  'text-[#b3261e] hover:bg-[rgba(179,38,30,0.06)] dark:text-[#ff8a80]'
export const TEXT_LINK =
  'text-[12.5px] font-medium whitespace-nowrap text-[#2f6bd8] hover:underline dark:text-[#8ab4ff]'

export const FIELD =
  'h-9 w-full rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-3 ' +
  'text-[13px] text-[var(--cat-ink)] outline-none placeholder:text-[var(--cat-ink-3)] ' +
  'focus:border-[var(--cat-ink-3)] disabled:bg-[var(--cat-bg)] disabled:text-[var(--cat-ink-2)]'

export const TH = 'py-2 pr-3 text-left text-[12px] font-normal text-[var(--cat-ink-3)]'
export const TD = 'border-t border-[var(--cat-border-soft)] py-2.5 pr-3 align-middle'
/** First and last cells line up with the card's own padding. */
export const TABLE =
  'w-full border-collapse text-[12.5px] text-[var(--cat-ink)] ' +
  '[&_td:first-child]:pl-5 [&_td:last-child]:pr-5 [&_th:first-child]:pl-5 [&_th:last-child]:pr-5'
