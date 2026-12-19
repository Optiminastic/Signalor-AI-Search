'use client'

import { useState } from 'react'

import { Card } from '@/features/catalyst/components/Card'
import { DataState } from '@/features/catalyst/components/DataState'
import { useEnhancements } from '@/hooks/usePageEnhancer'
import type { EnhancementSummary } from '@/lib/api/page-enhancer'

import { EnhancementView } from './EnhancementView'
import { PagePicker } from './PagePicker'

interface EnhancerPanelProps {
  slug: string | null
}

const STATUS: Record<EnhancementSummary['status'], string> = {
  working: 'Writing…',
  ready: 'Ready',
  failed: 'Failed',
}

function Row({
  run,
  onOpen,
}: {
  run: EnhancementSummary
  onOpen: (id: number) => void
}): JSX.Element {
  const counts =
    run.status === 'ready'
      ? `${run.suggestion_count} suggestions · ${run.applied_count} applied`
      : STATUS[run.status]
  return (
    <button
      type="button"
      onClick={() => onOpen(run.id)}
      className="flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--cat-border)] px-4 py-3 text-left last:border-b-0 hover:bg-[var(--cat-hover)]"
    >
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-[var(--cat-ink)]">
          {run.title || run.url}
        </span>
        <span className="block truncate text-[12px] text-[var(--cat-ink-3)]">{run.url}</span>
      </span>
      <span className="shrink-0 text-[12.5px] text-[var(--cat-ink-2)]">{counts}</span>
    </button>
  )
}

function History({ slug, onOpen }: { slug: string; onOpen: (id: number) => void }): JSX.Element {
  const { data = [], isLoading, isError } = useEnhancements(slug)
  return (
    <DataState
      isLoading={isLoading}
      isError={isError}
      isEmpty={!data.length}
      emptyTitle="No pages improved yet"
      emptyHint="Pick a page above to get suggestions written for your brand."
    >
      <Card className="p-0">
        {data.map(r => (
          <Row key={r.id} run={r} onOpen={onOpen} />
        ))}
      </Card>
    </DataState>
  )
}

/** Page Enhancer: suggestions for the brand's own pages, applied one at a time. */
export function EnhancerPanel({ slug }: EnhancerPanelProps): JSX.Element {
  const [openId, setOpenId] = useState<number | null>(null)
  if (!slug)
    return (
      <DataState isLoading isError={false}>
        {null}
      </DataState>
    )
  if (openId !== null)
    return <EnhancementView slug={slug} id={openId} onBack={() => setOpenId(null)} />
  return (
    <div className="flex flex-col gap-4">
      <PagePicker slug={slug} onStarted={setOpenId} />
      <History slug={slug} onOpen={setOpenId} />
    </div>
  )
}
