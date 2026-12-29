'use client'

import { useState } from 'react'

import { DataState } from '@/features/catalyst/components/DataState'
import { NewPromptForm } from '@/features/catalyst/components/prompt-tracker/NewPromptForm'
import { PromptFilterRow } from '@/features/catalyst/components/prompt-tracker/PromptFilterRow'
import { PromptTrackerBody } from '@/features/catalyst/components/prompt-tracker/PromptTrackerBody'
import { PromptsSkeleton } from '@/features/catalyst/components/skeletons/PromptsSkeleton'
import { NO_FILTERS, type PromptListFilters } from '@/features/catalyst/prompt-list-filters'
import { useActiveProject } from '@/hooks/useActiveProject'
import { usePromptMutations } from '@/hooks/usePromptMutations'
import { usePrompts } from '@/hooks/usePrompts'

/** The card around everything on the page: filters, diagrams, table and the FAQ row. */
const TRACKER_CARD =
  'cat-card-edge @container rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]'

const STATES = {
  emptyTitle: 'No prompts tracked yet',
  skeleton: <PromptsSkeleton />,
  emptyHint: 'Track a prompt to see how ChatGPT, Gemini, Perplexity and Claude answer it.',
}

function useFilters(): [PromptListFilters, (patch: Partial<PromptListFilters>) => void] {
  const [filters, setFilters] = useState(NO_FILTERS)
  return [filters, patch => setFilters(f => ({ ...f, ...patch }))]
}

export function PromptTrackerView(): JSX.Element {
  const { slug, isLoading: projectLoading } = useActiveProject()
  const { data, isLoading, isError } = usePrompts(slug)
  const { add, recheck: onRecheck, remove: onRemove, isAdding, busyId } = usePromptMutations(slug)
  const [composing, setComposing] = useState(false)
  const [filters, change] = useFilters()
  const isPending = projectLoading || isLoading
  const isEmpty = !slug || !data?.prompts.length

  return (
    <div className="w-full">
      {composing && (
        <NewPromptForm isAdding={isAdding} onSubmit={add} onClose={() => setComposing(false)} />
      )}
      <div className={TRACKER_CARD}>
        <PromptFilterRow
          filters={filters}
          onChange={change}
          showFilters={isPending || !isEmpty}
          onNewPrompt={() => setComposing(c => !c)}
        />
        <DataState isLoading={isPending} isError={isError} isEmpty={isEmpty} {...STATES}>
          {data && slug && (
            <PromptTrackerBody
              prompts={data.prompts}
              slug={slug}
              filters={filters}
              onEngine={engine => change({ engine })}
              {...{ busyId, onRecheck, onRemove }}
            />
          )}
        </DataState>
      </div>
    </div>
  )
}
