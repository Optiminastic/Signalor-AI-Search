import { useEffect, useState } from 'react'

const IN_VIEW_THRESHOLD = 0.4
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export interface SceneOptions {
  /** How many frames the scene has. */
  frames: number
  /** How long each frame stays, in milliseconds. */
  frameMs: number
}

export interface Scene {
  ref: (node: HTMLElement | null) => void
  frame: number
}

/**
 * Plays a scene frame by frame each time it scrolls into view, then rests on its last frame.
 * The last frame is also what the server renders and what reduced motion shows.
 */
export function useScene({ frames, frameMs }: SceneOptions): Scene {
  const last = frames - 1
  const [node, setNode] = useState<HTMLElement | null>(null)
  const [frame, setFrame] = useState(last)

  useEffect(() => {
    if (!node || window.matchMedia(REDUCED_MOTION).matches) return
    let timer: number | undefined
    const play = (next: number): void => {
      setFrame(next)
      if (next < last) timer = window.setTimeout(() => play(next + 1), frameMs)
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer)
        if (entry?.isIntersecting) play(0)
      },
      { threshold: IN_VIEW_THRESHOLD },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [node, last, frameMs])

  return { ref: setNode, frame }
}
