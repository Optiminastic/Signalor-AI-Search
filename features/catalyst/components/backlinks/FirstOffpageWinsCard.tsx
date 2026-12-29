'use client'

import { gapCategory } from '@/features/catalyst/components/backlinks/gap-categories'
import { GapSite } from '@/features/catalyst/components/backlinks/GapOffer'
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
import { useOffpagePeek } from '@/hooks/useOffpagePeek'
import type { CitationGap, FirstWins } from '@/lib/api/prompts'

function WinRow({ gap, rank }: { gap: CitationGap; rank: number }): JSX.Element {
  const category = gapCategory(gap)
  return (
    <li className="flex items-center gap-3 border-b border-[var(--cat-border)] py-2.5 last:border-0">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[var(--cat-hover)] text-[12px] font-semibold text-[var(--cat-ink)]">
        {rank}
      </span>
      <span className="min-w-0 flex-1">
        <GapSite gap={gap} />
        {category && <DomainTypeLabel category={category} />}
      </span>
      <span className="shrink-0 text-[12px] text-[var(--cat-ink-3)]">
        Cited in {gap.prompts_won} of your {gap.prompts_won === 1 ? 'prompt' : 'prompts'}
      </span>
    </li>
  )
}

function Result({ peek }: { peek: FirstWins }): JSX.Element {
  return (
    <>
      <p className="mb-1 text-[12.5px] text-[var(--cat-ink-3)]">{coverageLine(peek)}</p>
      {peek.wins.length > 0 ? (
        <ul>
          {peek.wins.map((gap, i) => (
            <WinRow key={gap.domain} gap={gap} rank={i + 1} />
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-[var(--cat-ink-2)]">
          No sites were cited instead of you in these answers.
        </p>
      )}
    </>
  )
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
  if (isLoading || isError || !data) return null
  const showResult = data.status === 'ready' || data.wins.length > 0
  return (
    <Card className="mb-4">
      <CardHead title="Your first 3 off-page wins" />
      {showResult ? <Result peek={data} /> : <Waiting peek={data} />}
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
