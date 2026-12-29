'use client'

import { useEffect, useState } from 'react'

import {
  parseTicks,
  type KitTicks,
} from '@/features/catalyst/components/backlinks/free-kit/free-kit-progress'

function storageKey(slug: string): string {
  return `signalor:free-kit:${slug}`
}

/**
 * Which kit steps the user has ticked for this brand, saved in this browser.
 *
 * A working note rather than shared state, like the task step checklist: Signalor cannot
 * see whether a profile was really claimed on a site it does not log in to.
 * Restored in an effect, not a lazy initializer, because the page is server-rendered.
 */
export function useKitTicks(slug: string | undefined): [KitTicks, (key: string) => void] {
  const [ticks, setTicks] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!slug) return

    setTicks(parseTicks(window.localStorage.getItem(storageKey(slug))))
  }, [slug])

  const toggle = (key: string): void => {
    if (!slug) return
    setTicks(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      window.localStorage.setItem(storageKey(slug), JSON.stringify([...next]))
      return next
    })
  }
  return [ticks, toggle]
}
