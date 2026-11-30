'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { useProductAudit } from '@/hooks/useProductAudit'

import { ProductAuditResults } from './ProductAuditResults'
import { ProductAuditToolbar } from './ProductAuditToolbar'

/** Shopping > Product pages: audit the site's product pages for AI shopping. Any site, built for Next.js. */
export function ProductPagesView(): JSX.Element {
  const { audit, isLoading, isError, running, start, startError } = useProductAudit()
  const finished = audit && audit.status !== 'queued' && audit.status !== 'running'
  return (
    <div className="flex flex-col gap-4 pb-6">
      <ProductAuditToolbar audit={audit} running={running} onStart={start} />
      {startError ? (
        <p role="alert" className="text-[12.5px] text-[#b91c1c] dark:text-[#f87171]">
          {startError}
        </p>
      ) : null}
      <DataState
        isLoading={isLoading}
        isError={isError}
        isEmpty={!finished}
        emptyTitle={running ? 'Audit running' : 'No product audit yet'}
        emptyHint={
          running
            ? 'Results appear here when it finishes.'
            : 'Run an audit to see how AI shopping assistants read your product pages.'
        }
      >
        {finished ? <ProductAuditResults audit={audit} /> : null}
      </DataState>
    </div>
  )
}
