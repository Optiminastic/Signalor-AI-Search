'use client'

import { useEffect, useRef } from 'react'

interface HeldOptions {
  /** What the value belongs to: another brand's numbers are never held over. */
  key: string
  ready: boolean
}

/**
 * The value, or the last finished one while a newer is loading (a new analysis, another
 * date range), so the page keeps its numbers instead of falling back to placeholders.
 */
export function useHeld<T>(value: T, { key, ready }: HeldOptions): T {
  const heldRef = useRef<{ key: string; value: T } | null>(null)
  useEffect(() => {
    if (ready) heldRef.current = { key, value }
  })
  if (ready) return value
  // Read while rendering on purpose: the value is rebuilt on every render, so keeping it
  // in state would loop. It only changes together with `ready`, which does re-render.
  // eslint-disable-next-line react-hooks/refs
  return heldRef.current?.key === key ? heldRef.current.value : value
}
