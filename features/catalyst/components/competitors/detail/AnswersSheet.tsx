'use client'

import type { HighlightTerm } from '@/features/catalyst/brand-terms'
import { dayOf, plural } from '@/features/catalyst/competitor-analysis'
import { PlaceChip } from '@/features/catalyst/components/competitors/detail/PlaceChip'
import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { ResponseText } from '@/features/catalyst/components/prompt-tracker/ResponseText'
import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { engineLabel } from '@/features/catalyst/engine-logos'
import type { ComparedAnswer, CompetitorCompare } from '@/lib/api/competitor-analysis'
import { ChevronDown } from '@/lib/icons'

interface AnswersSheetProps {
  title: string
  answers: ComparedAnswer[]
  data: CompetitorCompare
  onClose: () => void
}

/** Both brands' names and websites, longest first so a longer name wins over a part of it. */
function termsFor({ you, rival }: CompetitorCompare): HighlightTerm[] {
  const terms: HighlightTerm[] = [
    { value: you.name, kind: 'name' },
    { value: you.domain, kind: 'domain' },
    { value: rival.name, kind: 'rival' },
    { value: rival.domain, kind: 'rival' },
  ]
  return terms.filter(t => t.value.length > 1).sort((a, b) => b.value.length - a.value.length)
}

function AnswerItem({
  answer,
  data,
  open,
}: {
  answer: ComparedAnswer
  data: CompetitorCompare
  open: boolean
}): JSX.Element {
  const prompt = data.prompts.find(p => p.id === answer.prompt)?.text ?? ''
  return (
    <details
      open={open}
      className="group rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)]"
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <EngineLogo name={engineLabel(answer.engine)} size={18} />
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium text-[var(--cat-ink)]">{prompt}</span>
          <span className="text-[12px] text-[var(--cat-ink-3)]">
            {engineLabel(answer.engine)}, {dayOf(answer.checked_at)}
          </span>
        </span>
        <span className="flex shrink-0 gap-1">
          <PlaceChip side="rival" place={answer.rival} name={data.rival.name} />
          <PlaceChip side="you" place={answer.you} name="You" />
        </span>
        <ChevronDown
          size={15}
          aria-hidden
          className="mt-1 shrink-0 text-[var(--cat-ink-3)] transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-[var(--cat-border)] p-4">
        <ResponseText text={answer.text} terms={termsFor(data)} />
      </div>
    </details>
  )
}

/** The full AI answers behind a number, with both brands marked. */
export function AnswersSheet({ title, answers, data, onClose }: AnswersSheetProps): JSX.Element {
  return (
    <SideSheet
      size="regular"
      label={title}
      onClose={onClose}
      header={
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-[var(--cat-ink)]">{title}</h2>
          <p className="text-[12px] text-[var(--cat-ink-3)]">
            {plural(answers.length, 'AI response')}, word for word
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-2 p-4">
        {answers.map((answer, i) => (
          <AnswerItem key={answer.id} answer={answer} data={data} open={i === 0} />
        ))}
      </div>
    </SideSheet>
  )
}
