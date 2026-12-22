'use client'

import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

export interface ElementSize {
  width: number
  height: number
}

/** The rendered content size of an element, kept current with a ResizeObserver (0 before layout). */
export function useElementSize<T extends HTMLElement>(): [RefObject<T | null>, ElementSize] {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 })
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(entries => {
      const box = entries[0]?.contentRect
      const next = { width: Math.round(box?.width ?? 0), height: Math.round(box?.height ?? 0) }
      setSize(current =>
        current.width === next.width && current.height === next.height ? current : next,
      )
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, size]
}
