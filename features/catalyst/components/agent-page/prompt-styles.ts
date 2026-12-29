/** Shared by the cards under a reply that ask the owner to do something. */
export const PROMPT_CARD =
  'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)] px-3.5 py-2.5'
export const PROMPT_ICON =
  'grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
export const PROMPT_TITLE = 'block truncate text-[13px] font-medium text-[var(--cat-ink)]'
export const PROMPT_TEXT = 'block text-[12.5px] leading-snug text-[var(--cat-ink-2)]'
/** The quieter action: a filled chip, so it reads as a button on the card and not as its border. */
export const PROMPT_BUTTON =
  'inline-flex h-[34px] shrink-0 items-center gap-2 rounded-lg border border-[var(--cat-border)] bg-[var(--cat-hover)] px-3.5 text-[13px] font-semibold whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:border-[var(--cat-ink-3)] focus-visible:ring-2 focus-visible:ring-[#e04a3d] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50'
export const PROMPT_QUIET = 'shrink-0 text-[12px] text-[var(--cat-ink-3)]'
/** A logo sits on white in both themes, so a black mark (Notion) stays visible in dark mode. */
export const PROMPT_LOGO =
  'grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--cat-border)] bg-white'
export const BUTTON_ICON = { size: 14, strokeWidth: 2, 'aria-hidden': true } as const
