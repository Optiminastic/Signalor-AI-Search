'use client'

import { useRouter } from 'next/navigation'
import { useMemo } from 'react'

import { FaqBuilderRow } from '@/features/catalyst/components/prompt-tracker/FaqBuilderRow'
import {
  LEARNING_MIN_ANSWERS,
  learningCount,
} from '@/features/catalyst/components/prompt-tracker/learning-phase'
import { PromptDiagrams } from '@/features/catalyst/components/prompt-tracker/PromptDiagrams'
import { PromptTable } from '@/features/catalyst/components/prompt-tracker/PromptTable'
import {
  forEngine,
  listedPrompts,
  neverNamed,
  promptsInScope,
  type PromptListFilters,
} from '@/features/catalyst/prompt-list-filters'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { useBrandPath } from '@/hooks/useBrandPath'
import { Loader2 } from '@/lib/icons'

function PendingNote(): JSX.Element {
  return (
    <p className="flex items-center gap-1.5 border-b border-[var(--cat-border)] px-4 py-2 text-[12px] text-[var(--cat-ink-3)]">
      <Loader2 size={12} className="animate-spin" />
      Some prompts are still being answered. This list refreshes automatically.
    </p>
  )
}

function LearningNote({ count }: { count: number }): JSX.Element {
  return (
    <p className="border-b border-[var(--cat-border)] px-4 py-2 text-[12px] text-[var(--cat-ink-3)]">
      {count === 1 ? '1 prompt is' : `${String(count)} prompts are`} still learning. A score settles
      once a prompt has {LEARNING_MIN_ANSWERS} AI responses checked.
    </p>
  )
}

interface ListProps {
  prompts: TrackedPrompt[]
  busyId: number | null
  onRecheck: (trackId: number) => void
  onRemove: (trackId: number) => void
}

function PromptList({ prompts, ...actions }: ListProps): JSX.Element {
  const router = useRouter()
  const brandPath = useBrandPath()
  if (prompts.length === 0) {
    return (
      <p className="border-b border-[var(--cat-border)] px-4 py-8 text-center text-[13px] text-[var(--cat-ink-2)]">
        No prompts match. Clear the search or a filter to see more.
      </p>
    )
  }
  return (
    <PromptTable
      prompts={prompts}
      onOpen={prompt => router.push(brandPath(`prompt-tracker/${prompt.id}`))}
      {...actions}
    />
  )
}

interface BodyProps extends ListProps {
  slug: string
  filters: PromptListFilters
  onEngine: (engine: string) => void
}

/** Diagrams, table and FAQ row for the brand's prompts, narrowed by the filters. */
export function PromptTrackerBody({
  prompts,
  slug,
  filters,
  onEngine,
  ...actions
}: BodyProps): JSX.Element {
  const allEngines = useMemo(() => promptsInScope(prompts, filters), [prompts, filters])
  const scoped = useMemo(
    () => allEngines.map(p => forEngine(p, filters.engine)),
    [allEngines, filters.engine],
  )
  const learning = learningCount(prompts)
  return (
    <>
      <PromptDiagrams
        allEngines={allEngines}
        prompts={scoped}
        date={filters.date}
        engine={filters.engine}
        onEngine={onEngine}
      />
      {prompts.some(p => p.results.length === 0) && <PendingNote />}
      {learning > 0 && <LearningNote count={learning} />}
      <PromptList prompts={listedPrompts(scoped, filters)} {...actions} />
      <FaqBuilderRow slug={slug} never={neverNamed(prompts)} />
    </>
  )
}
