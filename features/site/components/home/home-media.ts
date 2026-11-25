/**
 * The looping clips on the home page. Each `poster` is a still frame of its clip:
 * shown before the video loads and, for people who turn motion off, instead of it.
 * Swap the files in `public/home/` to change the footage.
 */
export interface LoopMedia {
  video: string
  poster: string
}

export const HOME_MEDIA = {
  /** Behind the product panel and its step-chip tab: pressed flowers in sunlit greenery. */
  panel: { video: '/home/hero-loop.mp4', poster: '/home/hero-loop-poster.jpg' },
  /** Inside the two highlighted headline words: a soft teal light leak. */
  text: { video: '/home/text-loop.mp4', poster: '/home/text-loop-poster.jpg' },
  /** Behind the closing call to action. Reuses the panel clip until its own footage arrives. */
  cta: { video: '/home/hero-loop.mp4', poster: '/home/hero-loop-poster.jpg' },
} as const satisfies Record<string, LoopMedia>

/**
 * Which part of the text clip each pill shows. The pills are much wider than the
 * 16:9 clip, so object-position can only move it up and down; zooming in from a
 * chosen origin is what picks the bright side (the teal glow sits on the right).
 */
export const PILL_CROPS = {
  first: 'scale-[1.8] origin-[80%_35%]',
  second: 'scale-[1.8] origin-[100%_30%]',
} as const

export type PillCrop = keyof typeof PILL_CROPS
