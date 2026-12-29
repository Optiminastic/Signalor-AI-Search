'use client'

import { DataState } from '@/features/catalyst/components/DataState'
import { ShoppingSkeleton } from '@/features/catalyst/components/skeletons/ShoppingSkeleton'
import { useProductAudit, type ProductAuditState } from '@/hooks/useProductAudit'

import { GoogleShoppingButton } from './google/GoogleShoppingButton'
import { ProductAuditResults } from './ProductAuditResults'
import { ProductAuditToolbar } from './ProductAuditToolbar'

function Alert({ message }: { message: string | null }): JSX.Element | null {
  if (!message) return null
  return (
    <p role="alert" className="text-[12.5px] text-[#b91c1c] dark:text-[#f87171]">
      {message}
    </p>
  )
}

function GoogleAction({
  state,
  finished,
}: {
  state: ProductAuditState
  finished: boolean
}): JSX.Element | null {
  const canCheck = finished && (state.audit?.product_count ?? 0) > 0 && state.google.configured
  if (!canCheck) return null
  return (
    <GoogleShoppingButton
      running={state.googleRunning}
      disabled={state.running}
      onStart={state.startGoogle}
    />
  )
}

/** Shopping > Product pages: audit the site's product pages for AI shopping. Any site, built for Next.js. */
export function ProductPagesView(): JSX.Element {
  const state = useProductAudit()
  const { audit, isLoading, isError, running, start } = state
  const finished = audit !== null && audit.status !== 'queued' && audit.status !== 'running'
  return (
    <div className="flex flex-col gap-4 pb-6">
      <ProductAuditToolbar
        audit={audit}
        running={running}
        onStart={start}
        actions={<GoogleAction state={state} finished={finished} />}
      />
      <Alert message={state.googleError} />
      <Alert message={state.startError} />
      <DataState
        isLoading={isLoading}
        skeleton={<ShoppingSkeleton />}
        isError={isError}
        isEmpty={!finished}
        emptyTitle={running ? 'Audit running' : 'No product audit yet'}
        emptyHint={
          running
            ? 'Results appear here when it finishes.'
            : 'Run an audit to see how AI shopping assistants read your product pages.'
        }
      >
        {finished && audit ? <ProductAuditResults audit={audit} google={state.google} /> : null}
      </DataState>
    </div>
  )
}
