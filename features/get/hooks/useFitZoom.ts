import { useEffect, useRef, type RefObject } from 'react'

/** Below this width the screen is drawn as the narrow layout (no sidebar). */
export const COMPACT_BELOW_PX = 640

interface FitZoomOptions {
  /** The width the screen is designed at, and its narrow-layout width. */
  wide: number
  compact: number
}

/**
 * Keeps a fixed-size screen fitted to its frame: writes the scale the screen needs
 * into `--fit` on the frame, so CSS can zoom it. Returns the frame's ref.
 */
export function useFitZoom({ wide, compact }: FitZoomOptions): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const frame = ref.current
    if (!frame) return
    const fit = (): void => {
      const width = frame.clientWidth
      const design = width < COMPACT_BELOW_PX ? compact : wide
      frame.style.setProperty('--fit', String(width / design))
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [wide, compact])
  return ref
}
