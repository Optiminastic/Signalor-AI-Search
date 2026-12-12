'use client'

import { useEffect } from 'react'

import { useContentOptimisation } from '@/hooks/useContentOptimisation'
import type { PageSection } from '@/lib/api/content-sections'

import type { SectionApply } from './SectionCard'

export interface SectionApplier extends SectionApply {
  notice: string | null
  error: string | null
}

interface Options {
  slug: string | undefined
  runUrl: string | undefined
  url: string
}

/**
 * Applies a section's rewrites to the live page through the editor's existing route
 * (WordPress/Shopify plugin, or a GitHub pull request), one block at a time.
 */
export function useSectionApply({ slug, runUrl, url }: Options): SectionApplier {
  const co = useContentOptimisation({ slug, runUrl })
  const { url: coUrl, setUrl, applyText } = co
  useEffect(() => {
    if (url && coUrl !== url) setUrl(url)
  }, [url, coUrl, setUrl])

  return {
    canApply: co.applyMode !== 'none' && !co.applying,
    label: co.applyMode === 'github' ? 'Open PR' : 'Apply enhancement',
    hint: co.applyDisabledHint,
    notice: co.notice,
    error: co.error,
    apply: async (section: PageSection) => {
      for (const edit of section.edits) {
        if (!(await applyText(edit.current, edit.proposed))) return false
      }
      return true
    },
  }
}
