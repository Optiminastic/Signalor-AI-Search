import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { MENTION_TICKS } from '@/features/catalyst/components/prompt-tracker/MentionsMeter'
import type { TrackedPrompt } from '@/features/catalyst/prompt-tracker-data'

const TD = 'px-3 py-3.5 align-middle'

export interface PromptTotals {
  prompts: number
  mentions: number
  runs: number
}

/** The listed prompts added up. */
export function promptTotals(
  prompts: readonly Pick<TrackedPrompt, 'mentions' | 'runs'>[],
): PromptTotals {
  return {
    prompts: prompts.length,
    mentions: prompts.reduce((sum, p) => sum + p.mentions, 0),
    runs: prompts.reduce((sum, p) => sum + p.runs, 0),
  }
}

/**
 * The table's summary line, in the table's own look: same background and hairlines, labelled
 * like the column headers. No ring, meter or tags, which sets it apart from a prompt.
 */
export function PromptTotalsRow({ prompts }: { prompts: TrackedPrompt[] }): JSX.Element | null {
  const total = promptTotals(prompts)
  // One prompt is its own total, and nothing answered yet has nothing to add up.
  if (total.prompts < 2 || total.runs === 0) return null
  return (
    <tfoot className="border-b border-[var(--cat-border)]">
      <tr>
        <td />
        <th scope="row" className={`${TD} text-left font-normal whitespace-nowrap`}>
          <span className="text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
            Total
          </span>
          <span className="ml-3 text-[12px] text-[var(--cat-ink-3)]">
            {total.prompts} prompts, {total.runs} AI responses
          </span>
        </th>
        <td colSpan={3} />
        <td
          className={`${TD} whitespace-nowrap`}
          title={`Named in ${String(total.mentions)} of ${String(total.runs)} AI responses`}
        >
          <span className="flex items-center gap-2">
            {/* The rows' meter, unseen: it holds its width so the count sits under theirs. */}
            <span aria-hidden className="invisible">
              <TickBar value={0} ticks={MENTION_TICKS} showValue={false} />
            </span>
            <span className="text-[12px] text-[var(--cat-ink-2)] tabular-nums">
              <span className="font-bold text-[var(--cat-ink)]">{total.mentions}</span> of{' '}
              {total.runs}
            </span>
          </span>
        </td>
        <td colSpan={3} />
      </tr>
    </tfoot>
  )
}
