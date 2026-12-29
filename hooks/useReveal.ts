'use client'

import { useParams } from 'next/navigation'
import { useEffect, useRef, useState, type RefObject } from 'react'

/** wait: diagrams empty · play: drawing in · done: plain, later changes just move. */
type Phase = 'wait' | 'play' | 'done'

/** Longest delay plus longest drawing time in the `data-reveal` rules (app/globals.css). */
const PLAY_MS = 1300
/** A card has to be this far into the window before its diagrams draw. */
const MARGIN = '0px 0px -48px 0px'

/** Diagrams already drawn in this visit, by brand and page. A page reload starts a new visit. */
const drawn = new Set<string>()

function firstPhase(key: string): Phase {
  return drawn.has(key) ? 'done' : 'wait'
}

interface Reveal<T extends HTMLElement> {
  ref: RefObject<T | null>
  'data-reveal': Phase | undefined
}

/**
 * Draws a card's diagrams once per visit: when its data is ready and it is on screen.
 * Spread the result on the card; the marks inside carry `cat-arc`, `cat-line`, `cat-fill`,
 * `cat-tick`, `cat-grow`, `cat-pop` or `cat-late`. Coming back to the page shows the diagrams finished, at once.
 */
export function useReveal<T extends HTMLElement>(name: string, ready: boolean): Reveal<T> {
  // The brand, and the prompt or competitor when the page is about one.
  const page = Object.values(useParams() ?? {}).join('/')
  const key = `${page}:${name}`
  const ref = useRef<T>(null)
  const [state, setState] = useState(() => ({ key, phase: firstPhase(key) }))
  const phase = state.key === key ? state.phase : firstPhase(key)

  useEffect(() => {
    const card = ref.current
    if (!ready || !card || drawn.has(key)) return
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return
        observer.disconnect()
        drawn.add(key)
        setState({ key, phase: 'play' })
      },
      { rootMargin: MARGIN },
    )
    observer.observe(card)
    return () => observer.disconnect()
  }, [key, ready])

  useEffect(() => {
    if (phase !== 'play') return
    const timer = setTimeout(() => setState({ key, phase: 'done' }), PLAY_MS)
    return () => clearTimeout(timer)
  }, [key, phase])

  return { ref, 'data-reveal': phase === 'done' ? undefined : phase }
}
