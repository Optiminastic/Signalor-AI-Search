/**
 * The looping clip behind the product panel and inside the two headline pills.
 * `poster` is a still frame of it: shown before the video loads and, for people
 * who turn motion off, instead of it.
 *
 * Swap the files in `public/home/` to change the footage everywhere.
 */
export const HOME_MEDIA = {
  video: '/home/hero-loop.mp4',
  poster: '/home/hero-loop-poster.jpg',
} as const

/** Which part of the clip each pill shows (CSS object-position). */
export const PILL_CROPS = {
  first: 'object-[35%_55%]',
  second: 'object-[85%_40%]',
} as const

export type PillCrop = keyof typeof PILL_CROPS
