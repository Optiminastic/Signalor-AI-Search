import type { CSSProperties } from 'react'

/** When a mark starts drawing after its card appears, and optionally for how long. */
export function drawDelay(ms: number, time?: number): CSSProperties {
  const style: Record<string, string> = { '--cat-delay': `${Math.round(ms)}ms` }
  if (time !== undefined) style['--cat-time'] = `${Math.round(time)}ms`
  return style
}
