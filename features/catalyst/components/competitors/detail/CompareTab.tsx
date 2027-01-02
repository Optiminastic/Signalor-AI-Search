'use client'

import { useCallback, useState } from 'react'

import { AnswersSheet } from '@/features/catalyst/components/competitors/detail/AnswersSheet'
import { ContentTab } from '@/features/catalyst/components/competitors/detail/ContentTab'
import type { DetailTab } from '@/features/catalyst/components/competitors/detail/detail-tabs'
import { OverviewTab } from '@/features/catalyst/components/competitors/detail/OverviewTab'
import { PromptGapTab } from '@/features/catalyst/components/competitors/detail/PromptGapTab'
import type { ComparedAnswer, CompetitorCompare } from '@/lib/api/competitor-analysis'

export interface CompareTabProps {
  tab: DetailTab
  data: CompetitorCompare
}

/** The tabs counted from AI answers, and the panel that shows those answers. */
export function CompareTab({ tab, data }: CompareTabProps): JSX.Element {
  const [reading, setReading] = useState<{ title: string; answers: ComparedAnswer[] } | null>(null)
  const close = useCallback(() => setReading(null), [])
  if (data.answers.length === 0) {
    return (
      <p className="py-16 text-center text-[13px] text-[var(--cat-ink-3)]">
        No AI responses match these filters. Pick a longer period or all AI engines.
      </p>
    )
  }
  const props = {
    data,
    onRead: (title: string, answers: ComparedAnswer[]): void => setReading({ title, answers }),
  }
  return (
    <>
      {tab === 'overview' && <OverviewTab data={data} onRead={props.onRead} />}
      {tab === 'gap' && <PromptGapTab {...props} />}
      {tab === 'content' && <ContentTab {...props} />}
      {reading && <AnswersSheet {...reading} data={data} onClose={close} />}
    </>
  )
}
