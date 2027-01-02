'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { CitedGapItem } from '@/features/catalyst/components/prompt-tracker/detail/performance/CitedGapItem'
import { LINK } from '@/features/catalyst/components/prompt-tracker/detail/performance/link-class'
import {
  PerformanceCard,
  type InfoEntry,
} from '@/features/catalyst/components/prompt-tracker/detail/performance/PerformanceCard'
import { gapGroups } from '@/features/catalyst/geo-pillars'
import { typeOf } from '@/features/catalyst/overview-citation-changes'
import { promptGaps } from '@/features/catalyst/prompt-cited-gaps'
import {
  allAnswers,
  citationSplit,
  type CitationSplit,
  type PromptAnswers,
} from '@/features/catalyst/prompt-performance'
import { useBrandPath } from '@/hooks/useBrandPath'
import { useDomainTypes } from '@/hooks/useDomainTypes'
import { useGeoPillars } from '@/hooks/useGeoPillars'

const MAX_PAGES = 3
const NOTE = 'text-[12.5px] text-[var(--cat-ink-3)]'

const INFO: InfoEntry[] = [
  { term: 'Citation', text: 'A page the AI engine used as a source for its response.' },
  {
    term: 'Pages that don’t mention you',
    text: 'We opened the page and did not find your brand. Other companies’ own sites are left out, and so are pages we could not open.',
  },
  {
    term: 'Where this comes from',
    text: 'The sources in these responses. The page check comes from AI readiness and is renewed with each analysis.',
  },
]

const PARTS: { key: keyof Omit<CitationSplit, 'total'>; label: string; color: string }[] = [
  { key: 'yours', label: 'Your site', color: '#e04a3d' },
  { key: 'competitors', label: 'Competitors’ sites', color: '#2f6bd8' },
  { key: 'others', label: 'Other websites', color: '#a8a8b0' },
]

function Split({ split }: { split: CitationSplit }): JSX.Element {
  return (
    <>
      <div aria-hidden className="cat-fill flex gap-0.5">
        {PARTS.filter(p => split[p.key] > 0).map(p => (
          <span
            key={p.key}
            className="h-2.5 min-w-1.5 rounded-[3px]"
            style={{ flexGrow: split[p.key], flexBasis: 0, background: p.color }}
          />
        ))}
      </div>
      <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--cat-ink-3)]">
        {PARTS.map(p => (
          <span key={p.key} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-[3px]"
              style={{ background: p.color }}
            />
            {p.label}{' '}
            <b className="font-semibold text-[var(--cat-ink)] tabular-nums">{split[p.key]}</b>
          </span>
        ))}
      </p>
    </>
  )
}

interface CitedSitesCardProps {
  slug: string
  data: PromptAnswers
}

function Gaps({ slug, data }: CitedSitesCardProps): JSX.Element {
  const { data: pillars, isLoading } = useGeoPillars(slug)
  const types = useDomainTypes(slug)
  if (isLoading) return <p className={NOTE}>Loading…</p>
  if (!pillars?.cited) return <p className={NOTE}>Checked at your next analysis.</p>
  const answers = allAnswers(data.points)
  const gaps = promptGaps(gapGroups(pillars.cited.pages, types).open, answers)
  if (gaps.length === 0) {
    return <p className={NOTE}>We found none among the pages we could check for this prompt.</p>
  }
  return (
    <ul>
      {gaps.slice(0, MAX_PAGES).map(gap => (
        <CitedGapItem
          key={gap.page.url}
          gap={gap}
          total={answers.length}
          type={typeOf(types, gap.page.site)}
        />
      ))}
    </ul>
  )
}

/** Whose websites the answers rely on, and the pages among them that leave you out. */
export function CitedSitesCard({ slug, data }: CitedSitesCardProps): JSX.Element {
  const brandPath = useBrandPath()
  const split = citationSplit(data)
  return (
    <PerformanceCard
      title="Websites AI cited in these responses"
      note={
        split.total === 0
          ? 'These responses cite no websites.'
          : `${split.total} ${split.total === 1 ? 'citation' : 'citations'} in total.`
      }
      info={INFO}
    >
      {split.total > 0 && (
        <>
          <Split split={split} />
          <h3 className="mt-5 mb-2 text-[12.5px] font-semibold text-[var(--cat-ink)]">
            Cited pages that don’t mention you
          </h3>
          <Gaps slug={slug} data={data} />
        </>
      )}
      <p className="mt-auto pt-3">
        <TransitionLink
          href={`${brandPath('visibility')}?tab=website&view=crawlers`}
          className={LINK}
        >
          See these pages for all your prompts in AI readiness
        </TransitionLink>
      </p>
    </PerformanceCard>
  )
}
