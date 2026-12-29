import { learningNote } from '@/features/catalyst/components/prompt-tracker/learning-phase'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'
import { Gauge } from '@/lib/icons'

/** Marks a prompt whose score is still provisional; hover says how many answers are in. */
export function LearningBadge({ prompt }: { prompt: TrackedPrompt }): JSX.Element {
  return (
    <span
      title={learningNote(prompt)}
      className="inline-flex items-center gap-1 rounded-sm border border-[var(--cat-border)] bg-[var(--cat-hover)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--cat-ink-2)]"
    >
      <Gauge size={10} aria-hidden="true" />
      Learning
    </span>
  )
}
