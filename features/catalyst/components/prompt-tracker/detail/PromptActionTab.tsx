'use client'

import { useMemo } from 'react'

import {
  RankCard,
  RivalCard,
  SourceCard,
} from '@/features/catalyst/components/prompt-tracker/detail/PromptActionCards'
import { AnswerBlockPanel } from '@/features/catalyst/components/prompts/AnswerBlockPanel'
import {
  buildPromptActions,
  statusLine,
  type PromptActions,
} from '@/features/catalyst/prompt-actions'
import type { PromptEngineResult, TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { useAnswerTexts } from '@/hooks/useAnswerTexts'
import { useTrackedBrands } from '@/hooks/useTrackedBrands'

interface PromptActionTabProps {
  item: TrackedPrompt
  slug: string
  results: PromptEngineResult[]
}

function actionCount(actions: PromptActions): number {
  return actions.sources.length + actions.rivals.length + actions.notFirst.length
}

function ActionList({ actions }: { actions: PromptActions }): JSX.Element {
  if (actionCount(actions) === 0) {
    return (
      <p className="px-5 py-4 text-[13px] text-[var(--cat-ink-3)]">
        Nothing to chase here yet: the responses in this range name no outside sources or
        competitors.
      </p>
    )
  }
  return (
    <ul>
      {actions.notFirst.map(engine => (
        <RankCard key={engine.engine} engine={engine} />
      ))}
      {actions.rivals.map(rival => (
        <RivalCard key={rival.domain || rival.name} rival={rival} total={actions.answers} />
      ))}
      {actions.sources.map(source => (
        <SourceCard key={source.domain} source={source} total={actions.answers} />
      ))}
    </ul>
  )
}

/** What to do to win this prompt, from what the engines actually answered. */
export function PromptActionTab({ item, slug, results }: PromptActionTabProps): JSX.Element {
  const brands = useTrackedBrands(slug)
  const texts = useAnswerTexts(slug, item.id, results)
  const actions = useMemo(
    () => buildPromptActions({ results, texts, brands }),
    [results, texts, brands],
  )
  return (
    <div className="space-y-4">
      <section className="cat-card-edge overflow-hidden rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]">
        <div className="border-b border-[var(--cat-border)] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">
            Actions to win this prompt
          </h2>
          <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">{statusLine(actions)}</p>
        </div>
        <ActionList actions={actions} />
      </section>
      {/* Drafting is a billed call, so it only runs when the user asks. */}
      <AnswerBlockPanel slug={slug} trackId={item.id} promptText={item.prompt} />
    </div>
  )
}
