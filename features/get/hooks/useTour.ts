import { useEffect, useState } from 'react'

const IN_VIEW_THRESHOLD = 0.35

/** The item after `id`, going back to the first after the last. */
export function nextId<T extends string>(ids: readonly [T, ...T[]], id: T): T {
  return ids[ids.indexOf(id) + 1] ?? ids[0]
}

/** True while enough of the element is on screen for its tour to play. */
function useInView(node: HTMLElement | null): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: IN_VIEW_THRESHOLD },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])
  return inView
}

interface TourStage {
  ref: (node: HTMLElement | null) => void
  onPointerEnter: () => void
  onPointerLeave: () => void
  onFocus: () => void
  onBlur: () => void
}

export interface Tour<T extends string> {
  active: T
  /** False once a visitor has picked an item: the tour then stays where they put it. */
  auto: boolean
  /** The timer runs only on screen, and waits while the pointer or keyboard is on the section. */
  running: boolean
  advance: () => void
  pick: (id: T) => void
  /** Spread on the section that holds the tour. */
  stage: TourStage
}

/** Moves through a list by itself until a visitor picks something. */
export function useTour<T extends string>(ids: readonly [T, ...T[]]): Tour<T> {
  const [node, setNode] = useState<HTMLElement | null>(null)
  const [active, setActive] = useState<T>(ids[0])
  const [auto, setAuto] = useState(true)
  const [held, setHeld] = useState(false)
  const inView = useInView(node)
  const hold = (): void => setHeld(true)
  const release = (): void => setHeld(false)
  return {
    active,
    auto,
    running: inView && !held,
    advance: () => setActive(current => nextId(ids, current)),
    pick: id => {
      setAuto(false)
      setActive(id)
    },
    stage: {
      ref: setNode,
      onPointerEnter: hold,
      onPointerLeave: release,
      onFocus: hold,
      onBlur: release,
    },
  }
}
