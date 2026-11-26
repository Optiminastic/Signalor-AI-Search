'use client'

import { useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import { barAt, type Frame } from '@/features/catalyst/components/overview/stacked-bars'

export interface ActiveIndex {
  active: number
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void
  onPointerLeave: () => void
  onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => void
}

/** Which analysis is highlighted: the hovered (or arrow-key) one, else the latest. */
export function useActiveIndex(frame: Frame): ActiveIndex {
  const last = frame.count - 1
  const [chosen, setChosen] = useState<number | null>(null)
  const active = Math.min(chosen ?? last, last)
  const move = (step: number): void => setChosen(Math.max(0, Math.min(last, active + step)))
  return {
    active,
    onPointerMove: e =>
      setChosen(barAt(e.clientX - e.currentTarget.getBoundingClientRect().left, frame)),
    onPointerLeave: () => setChosen(null),
    onKeyDown: e => {
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    },
  }
}
