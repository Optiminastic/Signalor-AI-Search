import { useCallback, useSyncExternalStore } from 'react'

const PREFIX = 'signalor.cited-sites-seen.'
const listeners = new Set<() => void>()
/** Brands closed in this visit, so the popup stays closed even when storage is blocked. */
const closed = new Set<string>()

function read(brand: string): boolean {
  if (closed.has(brand)) return true
  try {
    return window.localStorage.getItem(PREFIX + brand) === '1'
  } catch {
    return false
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Whether this browser has already closed the cited-sites popup for a brand. */
export function useCitedSitesSeen(brand: string): { seen: boolean; markSeen: () => void } {
  // "Seen" on the server and before hydration, so the popup never flashes.
  const seen = useSyncExternalStore(
    subscribe,
    () => read(brand),
    () => true,
  )
  const markSeen = useCallback(() => {
    closed.add(brand)
    try {
      window.localStorage.setItem(PREFIX + brand, '1')
    } catch {
      // Storage blocked: the in-memory set still keeps it closed for this visit.
    }
    listeners.forEach(listener => listener())
  }, [brand])
  return { seen, markSeen }
}
