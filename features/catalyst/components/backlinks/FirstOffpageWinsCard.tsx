'use client'

import { topOffpageSites } from '@/features/catalyst/components/actions/offpage-sites'
import { OffpageTable } from '@/features/catalyst/components/actions/OffpageTable'
import { gapCategory } from '@/features/catalyst/components/backlinks/gap-categories'
import {
  coverageLine,
  engineNames,
  startLabel,
} from '@/features/catalyst/components/backlinks/peek-words'
import { Card } from '@/features/catalyst/components/Card'
import { CardHead } from '@/features/catalyst/components/CardHead'
import { DomainTypeLabel } from '@/features/catalyst/components/overview/DomainTypeLabel'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useCitationGaps } from '@/hooks/useCitationGaps'
import { useOffpagePeek } from '@/hooks/useOffpagePeek'
import type { CitationGap, CitationGaps, FirstWins } from '@/lib/api/prompts'

function Result({ peek, gaps }: { peek: FirstWins; gaps: CitationGaps }): JSX.Element {
  const { slug } = useActiveProject()
  const sites = topOffpageSites(gaps.targets)
  return (
    <>
      <p className="mb-1 text-[12.5px] text-[var(--cat-ink-3)]">{coverageLine(peek)}</p>
      {sites.length > 0 ? (
        <div className="-mx-4 mt-3 border-t border-[var(--cat-border)]">
          <OffpageTable
            sites={sites}
            slug={slug}
            allowance={gaps.requests}
            underSite={gap => <SiteKind gap={gap} />}
          />
        </div>
      ) : (
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          No sites you can get onto were cited instead of you in these answers.
        </p>
      )}
    </>
  )
}

function SiteKind({ gap }: { gap: CitationGap }): JSX.Element | null {
  const category = gapCategory(gap)
  return category ? <DomainTypeLabel category={category} /> : null
}

/** What to say while there is nothing to show yet, by where the peek stands. */
function Waiting({ peek }: { peek: FirstWins }): JSX.Element {
  if (peek.status === 'empty') {
    return (
      <p className="text-[13px] text-[var(--cat-ink-2)]">
        Add buying prompts to your brand first, then come back for your first three wins.
      </p>
    )
  }
  return (
    <p className="text-[13px] text-[var(--cat-ink-2)]">
      {peek.status === 'running'
        ? `Asking ${engineNames(peek.engines)} your buying prompts. This takes a minute.`
        : `Ask ${engineNames(peek.engines)} your top buying prompts and see which sites they cite instead of you. Free, no credits.`}
    </p>
  )
}

/**
 * The first three off-page wins: a free look at the sites AI cites for your top buying
 * prompts. The answers also join Citation Gaps below, so nothing here is thrown away.
 */
export function FirstOffpageWinsCard(): JSX.Element | null {
  const { slug } = useActiveProject()
  const { data, isLoading, isError, start, isStarting } = useOffpagePeek(slug)
  const { data: gaps } = useCitationGaps(slug)
  if (isLoading || isError || !data) return null
  const showResult = data.status === 'ready' || data.wins.length > 0
  return (
    <Card className="mb-4">
      <CardHead title="Your first 3 off-page wins" />
      {showResult ? gaps && <Result peek={data} gaps={gaps} /> : <Waiting peek={data} />}
      {data.status === 'partial' && (
        <div className="mt-3">
          <PrimaryButton onClick={start} disabled={isStarting}>
            {startLabel(data)}
          </PrimaryButton>
        </div>
      )}
    </Card>
  )
}
