import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import { SiteFavicon } from '@/features/catalyst/components/SiteFavicon'
import type { DomainCategory } from '@/features/catalyst/domain-categories'
import type { PromptGap } from '@/features/catalyst/prompt-cited-gaps'

interface CitedGapItemProps {
  gap: PromptGap
  /** Answers in the date range. */
  total: number
  type: DomainCategory | undefined
}

/** A page this prompt's answers use as a source that doesn't mention the brand. */
export function CitedGapItem({ gap, total, type }: CitedGapItemProps): JSX.Element {
  const { page, answers, engines } = gap
  return (
    <li className="flex items-start gap-3 border-t border-[var(--cat-border)] py-2.5 text-[12.5px]">
      <span className="mt-0.5">
        <SiteFavicon domain={page.site} size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium break-words text-[var(--cat-ink)]">{page.title || page.url}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--cat-ink-3)]">
          <span className="break-all">{page.site}</span>
          {type && <DomainTypeLabel category={type} />}
        </p>
        <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)] tabular-nums">
          Cited in {answers} of {total} {total === 1 ? 'response' : 'responses'}, by{' '}
          {new Intl.ListFormat('en-GB').format(engines)}
        </p>
      </div>
      <a href={page.url} target="_blank" rel="noopener noreferrer nofollow" className={LINK}>
        Open page
      </a>
    </li>
  )
}
