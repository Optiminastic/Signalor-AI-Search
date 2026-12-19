/**
 * Shared scroll-reveal settings for the marketing site. Every reveal plays
 * once, starting when the element is 100px inside the viewport.
 */
export const REVEAL_EASE = [0.22, 1, 0.36, 1] as const
export const RISE_EASE = [0.16, 1, 0.3, 1] as const
export const REVEAL_VIEWPORT = { once: true, margin: '-100px' } as const
export const STAGGER_STEP = 0.08
