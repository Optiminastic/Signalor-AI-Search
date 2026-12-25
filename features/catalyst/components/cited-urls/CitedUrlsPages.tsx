'use client'

import { useState } from 'react'

import { Pager } from '@/features/catalyst/components/backlinks/Pager'
import { CitedUrlsTable } from '@/features/catalyst/components/cited-urls/CitedUrlsTable'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useDomainTypes } from '@/hooks/useDomainTypes'
import type { CitedUrl } from '@/lib/api/cited-urls'

interface CitedUrlsPagesProps {
  rows: CitedUrl[]
  compared: boolean
}

const PAGE_SIZE = 25

/** The cited pages, 25 at a time, with where you are in the list and Previous / Next. */
export function CitedUrlsPages({ rows, compared }: CitedUrlsPagesProps): JSX.Element {
  const { slug } = useActiveProject()
  const types = useDomainTypes(slug)
  const [page, setPage] = useState(1)
  if (rows.length === 0) {
    return (
      <p className="text-[12.5px] text-[var(--cat-ink-3)]">
        No pages match your search and filters.
      </p>
    )
  }
  const from = (page - 1) * PAGE_SIZE
  const shown = rows.slice(from, from + PAGE_SIZE)
  return (
    <>
      <div className="overflow-x-auto">
        <CitedUrlsTable rows={shown} types={types} compared={compared} />
      </div>
      {rows.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="pt-3 text-[12px] text-[var(--cat-ink-3)]">
            Showing {from + 1}–{from + shown.length} of {rows.length} pages
          </p>
          <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} onPage={setPage} />
        </div>
      )}
    </>
  )
}
