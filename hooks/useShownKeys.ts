import { useState } from 'react'

/** Which lines are ticked on, and a way to flip one. */
export function useShownKeys(first: string[]): [Set<string>, (key: string) => void] {
  const [shown, setShown] = useState<Set<string>>(() => new Set(first))
  const toggle = (key: string): void =>
    setShown(cur => {
      const next = new Set(cur)
      if (!next.delete(key)) next.add(key)
      return next
    })
  return [shown, toggle]
}
