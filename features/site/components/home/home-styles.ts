/**
 * Class recipes for the redesigned home page.
 *
 * Buttons: near-black main button (white in dark mode) and a quiet outline
 * button. Signalor red is kept for highlights only (headline pill, links, the
 * active feature), never for these buttons.
 */
const BUTTON_BASE =
  'inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[14px] font-semibold transition-[translate,background-color,color] motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

export const HOME_PRIMARY_BUTTON = `${BUTTON_BASE} bg-foreground text-background hover:bg-foreground/90`

export const HOME_OUTLINE_BUTTON = `${BUTTON_BASE} border border-border bg-background text-foreground hover:bg-muted`

/** The small header buttons (Log in / Try for free). */
export const HOME_HEADER_PRIMARY = `${HOME_PRIMARY_BUTTON} h-9 px-3.5 text-[13.5px]`

export const HOME_HEADER_OUTLINE = `${HOME_OUTLINE_BUTTON} h-9 px-3.5 text-[13.5px]`

/** Content width shared by every redesigned section. */
export const HOME_CONTAINER = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

/** Buttons that sit on a photo or a dark panel: solid white, and a frosted outline. */
export const HOME_WHITE_BUTTON =
  'inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-4 text-[14px] font-semibold text-neutral-900 transition-[translate,background-color] hover:bg-white/90 motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

export const HOME_GLASS_BUTTON =
  'inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-white/10 px-4 text-[14px] font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
