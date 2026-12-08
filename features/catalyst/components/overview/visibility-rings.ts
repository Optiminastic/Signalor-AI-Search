/**
 * Geometry of the radial ring chart (one ring per brand, filled to its visibility).
 * Pure: no React. Each ring is a circle stroked with a dash: the track covers a fixed
 * sweep (three quarters of the circle, starting at the top), the value covers its share.
 */

/** Share of the circle each ring's track covers: from 12 o'clock round to 9 o'clock. */
export const SWEEP = 0.75
/** Most rings drawn; the rest of the leaderboard stays in the leaderboard card. */
export const MAX_RINGS = 6

export interface RingInput {
  key: string
  label: string
  value: number
  color: string
}

export interface Ring extends RingInput {
  radius: number
  /** Stroke dash for the grey track: [drawn, gap]. */
  track: [number, number]
  /** Stroke dash for the value arc: [drawn, gap]. */
  arc: [number, number]
}

export interface RingFrame {
  outer: number
  width: number
  gap: number
}

/** Outermost ring first; each next one sits `width + gap` further in. */
export function rings(inputs: RingInput[], frame: RingFrame): Ring[] {
  return inputs.slice(0, MAX_RINGS).map((input, i) => {
    const radius = frame.outer - i * (frame.width + frame.gap)
    const circumference = 2 * Math.PI * radius
    const trackLength = circumference * SWEEP
    const share = Math.min(100, Math.max(0, input.value)) / 100
    return {
      ...input,
      radius,
      track: [trackLength, circumference],
      arc: [trackLength * share, circumference],
    }
  })
}
