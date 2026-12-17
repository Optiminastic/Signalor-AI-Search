'use client'

import { useState } from 'react'

import { EngineLogo } from '@/features/catalyst/components/EngineLogo'
import { AnswerSidePanel } from '@/features/catalyst/components/prompt-tracker/detail/AnswerSidePanel'
import { ResponseText } from '@/features/catalyst/components/prompt-tracker/ResponseText'
import { answerBrands, type TrackedBrand } from '@/features/catalyst/prompt-answer-brands'
import type { PromptEngineResult } from '@/features/catalyst/prompt-tracker-data'
import { useBrandTerms } from '@/hooks/useBrandTerms'

/** Answers longer than this are folded until "Show full answer". */
const FOLD_CHARS = 1600

function answerTime(iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function statusLabel(result: PromptEngineResult): string {
  if (!result.mentioned) return "Doesn't mention you"
  return result.brandCited ? 'Mentions and cites you' : 'Mentions you'
}

function StatusPill({ result }: { result: PromptEngineResult }): JSX.Element {
  const label = statusLabel(result)
  const color = result.mentioned ? '#1e8a5c' : 'var(--cat-ink-3)'
  return (
    <span
      className="flex items-center gap-2 rounded-full bg-[var(--cat-hover)] px-3 py-1 text-[12.5px]"
      style={{ color }}
    >
      <span
        aria-hidden
        className="h-3 w-3 rounded-full border-2"
        style={{
          borderColor: color,
          backgroundColor: result.mentioned ? `${color}33` : 'transparent',
        }}
      />
      {label}
    </span>
  )
}

function AnswerBody({ text, result }: { text: string; result: PromptEngineResult }): JSX.Element {
  const [open, setOpen] = useState(false)
  const terms = useBrandTerms(result.citations)
  if (!text)
    return (
      <p className="text-[13px] text-[var(--cat-ink-3)]">
        No answer text was captured for this run.
      </p>
    )
  const folded = !open && text.length > FOLD_CHARS
  return (
    <div>
      <div
        className={`text-[14px] leading-relaxed ${folded ? 'max-h-[420px] overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]' : ''}`}
      >
        <ResponseText text={text} terms={terms} />
      </div>
      {text.length > FOLD_CHARS && (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="mt-3 text-[12.5px] font-medium text-[var(--cat-ink-2)] underline-offset-2 hover:text-[var(--cat-ink)] hover:underline"
        >
          {open ? 'Show less' : 'Show full answer'}
        </button>
      )}
    </div>
  )
}

interface AnswerCardProps {
  result: PromptEngineResult
  text: string
  brands: TrackedBrand[]
}

/** One engine's answer: the text on the left, its brands and sources on the right. */
export function AnswerCard({ result, text, brands }: AnswerCardProps): JSX.Element {
  const inAnswer = answerBrands({ text, result, brands })
  return (
    <article className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-6">
      <header className="flex flex-wrap items-center gap-3">
        <EngineLogo name={result.engineLabel} size={20} />
        <span className="text-[14px] font-semibold text-[var(--cat-ink)]">
          {result.engineLabel}
        </span>
        <span className="text-[13px] text-[var(--cat-ink-3)]">{answerTime(result.checkedAt)}</span>
        <StatusPill result={result} />
      </header>
      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <AnswerBody text={text} result={result} />
        <div className="border-t border-[var(--cat-border)] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <AnswerSidePanel brands={inAnswer} citations={result.citations} />
        </div>
      </div>
    </article>
  )
}
