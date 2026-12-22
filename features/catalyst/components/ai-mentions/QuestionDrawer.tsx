'use client'

import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { compactNumber, platformLabel } from '@/features/catalyst/signals/ai-mentions-view-model'
import type { AiMentionQuestion } from '@/lib/api/ai-mentions'
import { ArrowUpRight, Plus } from '@/lib/icons'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'

interface QuestionDrawerProps {
  question: AiMentionQuestion
  tracked: boolean
  onTrack: () => void
  onClose: () => void
}

function Header(): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">AI answer</p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">
        What the AI said, and the sources it cited
      </p>
    </div>
  )
}

function Sources({ question }: { question: AiMentionQuestion }): JSX.Element {
  if (question.sources.length === 0)
    return <p className="text-[12.5px] text-[var(--cat-ink-3)]">No sources cited.</p>
  return (
    <ul className="flex flex-col divide-y divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]">
      {question.sources.map(s => (
        <li key={s.url} className="px-3 py-2">
          <a
            href={s.url}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-1 text-[13px] font-medium text-[var(--cat-ink)] hover:underline"
          >
            <span className="truncate">{s.title || s.domain}</span>
            <ArrowUpRight size={12} aria-hidden className="shrink-0" />
          </a>
          <span className="font-mono text-[11.5px] text-[var(--cat-ink-3)]">{s.domain}</span>
        </li>
      ))}
    </ul>
  )
}

function TrackButton({ tracked, onTrack }: { tracked: boolean; onTrack: () => void }): JSX.Element {
  return (
    <button
      type="button"
      onClick={onTrack}
      disabled={tracked}
      className="inline-flex h-[34px] items-center gap-1.5 self-start rounded-lg border border-[var(--cat-card-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:opacity-60"
    >
      <Plus size={15} aria-hidden />
      {tracked ? 'Added to prompt tracking' : 'Track this question'}
    </button>
  )
}

/** One question: the answer excerpt (plain text), its sources, and tracking it as a prompt. */
export function QuestionDrawer({
  question,
  tracked,
  onTrack,
  onClose,
}: QuestionDrawerProps): JSX.Element {
  return (
    <SideSheet label={`Answer for ${question.question}`} header={<Header />} onClose={onClose}>
      <div className="flex w-full max-w-[760px] flex-col gap-5 p-5">
        <div className="flex flex-col gap-2">
          <h3 className="text-[17px] font-semibold text-[var(--cat-ink)] first-letter:uppercase">
            {question.question}
          </h3>
          <p className="text-[12.5px] text-[var(--cat-ink-3)]">
            {platformLabel(question.platform)} · {compactNumber(question.ai_search_volume)} searches
            a month
          </p>
          <TrackButton tracked={tracked} onTrack={onTrack} />
        </div>
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Answer excerpt</h4>
          <p className="rounded-xl border border-[var(--cat-card-border)] p-3 text-[13px] leading-relaxed whitespace-pre-line text-[var(--cat-ink-2)]">
            {question.answer_excerpt || 'No answer text was returned.'}
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>Sources cited</h4>
          <Sources question={question} />
        </section>
      </div>
    </SideSheet>
  )
}
