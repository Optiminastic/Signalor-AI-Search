'use client'

import { useEffect } from 'react'

import { useFirstWinsStore } from '@/stores/useFirstWinsStore'

/** Records that the brand's bot check verdict was seen, which is the First 3 Wins "bot check" win. */
export function useMarkBotChecked(slug: string | undefined, seen: boolean): void {
  const markBotChecked = useFirstWinsStore(s => s.markBotChecked)
  useEffect(() => {
    if (slug && seen) markBotChecked(slug)
  }, [slug, seen, markBotChecked])
}
