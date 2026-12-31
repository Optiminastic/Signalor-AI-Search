import { useEffect, useRef, type RefObject } from 'react'

/** Draws the picture as it looks `u` seconds after it appeared. */
export type Draw = (u: number) => void

/** The moment shown to people who asked their phone for less movement. */
const STILL_SECONDS = 3

/**
 * Runs a scene's drawing on every frame. `setup` finds the scene's elements once and returns
 * the function that moves them; React doesn't re-render while it runs.
 */
export function useFrame(setup: (root: HTMLElement) => Draw): RefObject<HTMLDivElement | null> {
  const root = useRef<HTMLDivElement>(null)
  const first = useRef(setup)
  useEffect(() => {
    if (!root.current) return
    const draw = first.current(root.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(STILL_SECONDS)
      return
    }
    let id = 0
    let start = 0
    const frame = (now: number): void => {
      start ||= now
      draw((now - start) / 1000)
      id = requestAnimationFrame(frame)
    }
    draw(0)
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [])
  return root
}
