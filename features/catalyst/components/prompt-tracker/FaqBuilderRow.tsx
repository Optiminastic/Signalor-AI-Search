'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { generateAnswerGapFaq, type AnswerGapFaq } from '@/lib/api/prompts'
import { Check, Copy, Loader2, Sparkles } from '@/lib/icons'

function toMarkdown(faq: AnswerGapFaq): string {
  return faq.items.map(i => `### ${i.question}\n\n${i.answer}`).join('\n\n')
}

function CopyChip({ label, text }: { label: string; text: string }): JSX.Element {
  const [copied, setCopied] = useState(false)
  const copy = (): void => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    })
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[12px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
    >
      {copied ? <Check size={13} className="text-[#2FBE7E]" /> : <Copy size={13} />}
      {copied ? 'Copied' : label}
    </button>
  )
}

function FaqResult({ faq }: { faq: AnswerGapFaq }): JSX.Element {
  return (
    <>
      <div className="flex flex-col divide-y divide-[var(--cat-border-soft)]">
        {faq.items.map(item => (
          <div key={item.question} className="py-2.5 first:pt-0 last:pb-0">
            <p className="text-[13px] font-semibold text-[var(--cat-ink)]">{item.question}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-[var(--cat-ink-2)]">
              {item.answer}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--cat-border-soft)] pt-3">
        <CopyChip label="Copy FAQ (Markdown)" text={toMarkdown(faq)} />
        <CopyChip label="Copy FAQPage JSON-LD" text={faq.jsonld} />
        <span className="text-[11px] text-[var(--cat-ink-3)]">
          Publish both on the page your buyers land on, then re-run the analysis.
        </span>
      </div>
    </>
  )
}

function FaqIntro({ never }: { never: number }): JSX.Element {
  const lead =
    never > 0 ? `${never} ${never === 1 ? 'prompt never names' : 'prompts never name'} you. ` : ''
  return (
    <p className="min-w-0 text-[13px] text-[var(--cat-ink-2)]">
      {lead}Write an FAQ for your site that answers your weakest prompts.
    </p>
  )
}

interface FaqBuilderRowProps {
  slug: string
  /** Prompts no AI answer names you in. */
  never: number
}

/**
 * The card's last row: turns the run's weakest tracked prompts (the questions AI answers
 * without you) into FAQ copy and FAQPage schema for the brand's own site.
 */
export function FaqBuilderRow({ slug, never }: FaqBuilderRowProps): JSX.Element {
  const mutation = useMutation({
    mutationFn: () => generateAnswerGapFaq(slug),
    onError: () => toast.error('Could not write the FAQ. Please try again.'),
  })
  const Icon = mutation.isPending ? Loader2 : Sparkles
  return (
    <section aria-label="FAQ for your weakest prompts" className="px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <FaqIntro never={never} />
        {!mutation.data && (
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={() => mutation.mutate()}
            className={PLAN_OUTLINE_BUTTON}
          >
            <Icon size={14} className={mutation.isPending ? 'animate-spin' : ''} aria-hidden />
            {mutation.isPending ? 'Writing your FAQ…' : 'Write FAQ'}
          </button>
        )}
      </div>
      {mutation.data && (
        <div className="mt-3 border-t border-[var(--cat-border-soft)] pt-3">
          <FaqResult faq={mutation.data} />
        </div>
      )}
    </section>
  )
}
