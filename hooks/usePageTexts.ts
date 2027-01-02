'use client'

import { useQuery, type Query } from '@tanstack/react-query'
import { useState } from 'react'

import type {
  PageTexts,
  TextField,
} from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { writePageTexts } from '@/lib/api/fixes'

export interface PageTextsState {
  /** Each page's texts now and the new ones, with the person's own edits on top. */
  texts: PageTexts
  edit: (url: string, field: TextField, text: string) => void
  write: () => void
  isWriting: boolean
  /** Why nothing was written, or ''. */
  error: string
}

interface PageTextsInput {
  pages: readonly string[]
  recId: number | null
  /** Written for this action before. */
  saved: PageTexts
  /** What the analysis read, until the pages are read again. */
  crawled: PageTexts
  /** False when the plan doesn't include them. */
  allowed: boolean
}

type Edits = Record<string, Partial<Record<TextField, string>>>

function withEdits(texts: PageTexts, edits: Edits): PageTexts {
  const edited = Object.entries(edits).map(([url, own]) => {
    const page = texts[url] ?? { now: {}, state: {}, new: {} }
    return [url, { ...page, new: { ...page.new, ...own } }]
  })
  return { ...texts, ...Object.fromEntries(edited) }
}

/** Pages written without asking; beyond these the person says when to go on. */
const AUTO_PAGES = 96
/** The server writes a list in rounds; the next one starts right after the last. */
const NEXT_ROUND_MS = 50

/** True while pages are left that were never tried, up to the automatic limit. */
export function hasMore(pages: readonly string[], texts: PageTexts): boolean {
  const tried = pages.filter(url => url in texts).length
  return tried < Math.min(pages.length, AUTO_PAGES)
}

/**
 * The ready texts of one action's pages. The server writes them once and keeps them, so the
 * first visit asks for them by itself and every later one shows the saved ones.
 */
export function usePageTexts(input: PageTextsInput): PageTextsState {
  const { pages, recId, saved, crawled, allowed } = input
  const { slug } = useActiveProject()
  const [edits, setEdits] = useState<Edits>({})
  const canWrite = allowed && Boolean(slug) && recId !== null

  const writing = useQuery({
    queryKey: ['catalyst', 'page-texts', slug ?? '', recId],
    queryFn: () => writePageTexts(slug ?? '', recId ?? 0),
    enabled: canWrite && hasMore(pages, saved),
    refetchInterval: ({ state }: Query<PageTexts>) =>
      state.status === 'success' && hasMore(pages, state.data ?? {}) ? NEXT_ROUND_MS : false,
    staleTime: Infinity,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })

  return {
    texts: withEdits({ ...crawled, ...saved, ...writing.data }, edits),
    edit: (url, field, text) =>
      setEdits(all => ({ ...all, [url]: { ...all[url], [field]: text } })),
    write: () => void writing.refetch(),
    isWriting: writing.isFetching,
    error: writing.error instanceof Error ? writing.error.message : '',
  }
}
