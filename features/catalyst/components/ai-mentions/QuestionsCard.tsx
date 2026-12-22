'use client'

import { useState } from 'react'

import { Segmented } from '@/features/catalyst/components/overview/Segmented'
import { PLAN_CARD } from '@/features/catalyst/components/plan/plan-styles'
import type { AiMentionsLatest } from '@/lib/api/ai-mentions'

import { QuestionDrawer } from './QuestionDrawer'
import { QuestionsTable } from './QuestionsTable'

type Tab = 'brand' | 'gap'

interface QuestionsCardProps {
  latest: AiMentionsLatest
  tracked: string | null
  onTrack: (question: string) => void
}

const EMPTY: Record<Tab, string> = {
  brand: 'No AI answers mention you yet. The Gaps tab shows where to start.',
  gap: 'No gaps found: wherever your competitors are named, you are too.',
}

interface CardHeaderProps {
  latest: AiMentionsLatest
  tab: Tab
  onTab: (tab: Tab) => void
}

function CardHeader({ latest, tab, onTab }: CardHeaderProps): JSX.Element {
  const options = [
    { value: 'brand' as const, label: 'Questions you’re in', count: latest.brand_questions.length },
    { value: 'gap' as const, label: 'Gaps', count: latest.gap_questions.length },
  ]
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <Segmented label="Questions" options={options} value={tab} onChange={onTab} />
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        Real questions people ask, biggest demand first
      </p>
    </div>
  )
}

/** "Questions you're in" and "Gaps", one table, with a drawer per question. */
export function QuestionsCard({ latest, tracked, onTrack }: QuestionsCardProps): JSX.Element {
  const [tab, setTab] = useState<Tab>(latest.brand_questions.length ? 'brand' : 'gap')
  const [open, setOpen] = useState<number | null>(null)
  const rows = tab === 'brand' ? latest.brand_questions : latest.gap_questions
  const question = open === null ? undefined : rows[open]
  const switchTab = (next: Tab): void => {
    setTab(next)
    setOpen(null)
  }
  return (
    <section aria-label="AI questions" className={PLAN_CARD}>
      <CardHeader latest={latest} tab={tab} onTab={switchTab} />
      {rows.length ? (
        <QuestionsTable
          questions={rows}
          brand={latest.brand_domain}
          includeBrand={tab === 'brand'}
          onOpen={setOpen}
        />
      ) : (
        <p className="px-4 pb-5 text-[12.5px] text-[var(--cat-ink-3)]">{EMPTY[tab]}</p>
      )}
      {question ? (
        <QuestionDrawer
          question={question}
          tracked={tracked === question.question}
          onTrack={() => onTrack(question.question)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  )
}
