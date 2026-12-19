'use client'

import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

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
  /** The action Actions sent the owner here to fix (?fix=<id>), if any. */
  fixId: number | null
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
  const { mutate } = mutation
  return {
    scan: useCallback(() => mutate(), [mutate]),
    scanning: mutation.isPending,
    scanError: mutation.error ? mutation.error.message : null,
  }
}

/** A link from Actions (?page=<url>&fix=<id>) opens that page, for that action. */
function useLinkedPage(): { page: string; fixId: number | null } {
  const params = useSearchParams()
  const fix = Number(params.get('fix'))
  return { page: params.get('page') ?? '', fixId: Number.isInteger(fix) && fix > 0 ? fix : null }
}

interface AutoScan {
  url: string
  wanted: boolean
  unscanned: boolean
  scan: ScanState
}

/** Coming from "Fix with agent" on a page never scanned: scan it once without a second click. */
function useAutoScan({ url, wanted, unscanned, scan }: AutoScan): void {
  const tried = useRef(new Set<string>())
  const { scanning, scan: start } = scan
  useEffect(() => {
    if (!wanted || !unscanned || scanning || !url || tried.current.has(url)) return
    tried.current.add(url)
    start()
  }, [wanted, unscanned, scanning, url, start])
}

function useAudit({ slug, email }: Options, url: string): UseQueryResult<PageSectionAudit | null> {
  return useQuery({
    queryKey: ['content-sections', 'audit', slug, url],
    enabled: Boolean(slug && email && url),
    queryFn: () => getPageSections(slug as string, email as string, url),
  })
}

/** Pages, the selected page's saved section audit, scanning, and which sections were applied. */

export function usePageSections(options: Options): PageSectionsState {
  const { slug, email, runUrl } = options
  const ready = Boolean(slug && email)
  const linked = useLinkedPage()
  const [chosenUrl, setUrl] = useState(linked.page)
  const [appliedByUrl, setAppliedByUrl] = useState<Record<string, number[]>>({})

  const pagesQuery = useQuery({
    queryKey: ['content-sections', 'pages', slug],
    enabled: ready,
    queryFn: () => listSectionPages(slug as string, email as string),
  })
  const pages = pagesQuery.data ?? []
  const url = chosenUrl || pages[0]?.url || runUrl || ''

  const auditQuery = useAudit(options, url)
  const markApplied = useCallback(
    (index: number) => setAppliedByUrl(prev => ({ ...prev, [url]: [...(prev[url] ?? []), index] })),
    [url],
  )
  const scan = useScan(options, url, () => setAppliedByUrl(prev => ({ ...prev, [url]: [] })))
  const unscanned = auditQuery.isSuccess && auditQuery.data === null
  useAutoScan({ url, wanted: linked.fixId !== null, unscanned, scan })

  return {
    pages,
    url,
    setUrl,
    audit: auditQuery.data ?? null,
    auditLoading: auditQuery.isLoading,
    ...scan,
    applied: new Set(appliedByUrl[url] ?? []),
    markApplied,
    fixId: linked.fixId,
  }
}
