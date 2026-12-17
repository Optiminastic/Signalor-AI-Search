'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useCallback, useState } from 'react'

import {
  getPageSections,
  listSectionPages,
  scanPageSections,
  type PageSectionAudit,
  type SectionPage,
} from '@/lib/api/content-sections'

export interface PageSectionsState {
  pages: SectionPage[]
  url: string
  setUrl: (url: string) => void
  audit: PageSectionAudit | null
  auditLoading: boolean
  scan: () => void
  scanning: boolean
  scanError: string | null
  applied: ReadonlySet<number>
  markApplied: (index: number) => void
}

interface Options {
  slug: string | undefined
  email: string | undefined
  runUrl: string | undefined
}

interface ScanState {
  scan: () => void
  scanning: boolean
  scanError: string | null
}

function useScan(options: Options, url: string, onScanned: () => void): ScanState {
  const { slug, email } = options
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => scanPageSections(slug as string, email as string, url),
    onSuccess: audit => {
      queryClient.setQueryData(['content-sections', 'audit', slug, url], audit)
      onScanned()
      void queryClient.invalidateQueries({ queryKey: ['content-sections', 'pages', slug] })
    },
  })
  return {
    scan: () => mutation.mutate(),
    scanning: mutation.isPending,
    scanError: mutation.error ? mutation.error.message : null,
  }
}

/** Pages, the selected page's saved section audit, scanning, and which sections were applied. */
/** A link from Actions (?page=<url>) opens that page first. */
function useLinkedPage(): string {
  return useSearchParams().get('page') ?? ''
}

export function usePageSections(options: Options): PageSectionsState {
  const { slug, email, runUrl } = options
  const ready = Boolean(slug && email)
  const linked = useLinkedPage()
  const [chosenUrl, setUrl] = useState(linked)
  const [appliedByUrl, setAppliedByUrl] = useState<Record<string, number[]>>({})

  const pagesQuery = useQuery({
    queryKey: ['content-sections', 'pages', slug],
    enabled: ready,
    queryFn: () => listSectionPages(slug as string, email as string),
  })
  const pages = pagesQuery.data ?? []
  const url = chosenUrl || pages[0]?.url || runUrl || ''

  const auditQuery = useQuery({
    queryKey: ['content-sections', 'audit', slug, url],
    enabled: ready && Boolean(url),
    queryFn: () => getPageSections(slug as string, email as string, url),
  })
  const markApplied = useCallback(
    (index: number) => setAppliedByUrl(prev => ({ ...prev, [url]: [...(prev[url] ?? []), index] })),
    [url],
  )
  const scan = useScan(options, url, () => setAppliedByUrl(prev => ({ ...prev, [url]: [] })))

  return {
    pages,
    url,
    setUrl,
    audit: auditQuery.data ?? null,
    auditLoading: auditQuery.isLoading,
    ...scan,
    applied: new Set(appliedByUrl[url] ?? []),
    markApplied,
  }
}
