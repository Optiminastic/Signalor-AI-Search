'use client'

import { TransitionLink } from '@/components/TransitionLink'
import { formatDay, formatVolume } from '@/features/catalyst/components/content-studio/draft-page'
import { FunnelStages } from '@/features/catalyst/components/content-studio/FunnelStages'
import { useBrandPath } from '@/hooks/useBrandPath'
import type { ContentDraft } from '@/lib/api/content-drafts'
import { AlertTriangle } from '@/lib/icons'

const CELL = 'flex flex-col gap-0.5 px-3 py-2'
const KEY = 'text-[11px] text-[var(--cat-ink-3)]'
const VALUE = 'text-[13px] font-medium text-[var(--cat-ink)] tabular-nums'

/** Your team's view of what the page targets: keyword, its demand, difficulty and buying stage. */
function KeywordRow({ draft }: { draft: ContentDraft }): JSX.Element {
  return (
    <div className="grid grid-cols-1 divide-y divide-[var(--cat-border-soft)] rounded-lg border border-[var(--cat-border-soft)] sm:grid-cols-[2fr_1fr_1fr_2.4fr] sm:divide-x sm:divide-y-0">
      <div className={CELL}>
        <span className={KEY}>Keyword</span>
        <span className={`${VALUE} truncate`}>{draft.keyword || draft.topic}</span>
      </div>
      <div className={CELL}>
        <span className={KEY} title="Monthly searches for this keyword">
          Volume
        </span>
        <span className={VALUE}>{formatVolume(draft.search_volume)}</span>
      </div>
      <div className={CELL}>
        <span className={KEY} title="Keyword difficulty, 0–100">
          KD
        </span>
        <span className={VALUE}>{draft.keyword_difficulty ?? '—'}</span>
      </div>
      <div className={CELL}>
        <span className={KEY} title="Share of people searching this keyword at each buying stage">
          Buyer stage
        </span>
        <FunnelStages funnel={draft.funnel} />
      </div>
    </div>
  )
}

function Byline({ draft }: { draft: ContentDraft }): JSX.Element {
  const brandPath = useBrandPath()
  if (!draft.author) {
    return (
      <p className="flex items-center gap-1.5 text-[12px] text-[#8a5a00]">
        <AlertTriangle size={13} />
        No author yet. Add one in{' '}
        <TransitionLink href={brandPath('brand-profile')} className="font-medium underline">
          Brand Profile
        </TransitionLink>{' '}
        before publishing.
      </p>
    )
  }
  return (
    <p className="text-[12px] text-[var(--cat-ink-2)]">
      By <span className="font-medium text-[var(--cat-ink)]">{draft.author.name}</span>
      {draft.author.bio && <span className="text-[var(--cat-ink-3)]"> · {draft.author.bio}</span>}
    </p>
  )
}

function Dates({ draft }: { draft: ContentDraft }): JSX.Element {
  const published = formatDay(draft.published_at)
  return (
    <p className="text-[12px] text-[var(--cat-ink-3)]">
      {published
        ? `Published ${published} · Last updated ${formatDay(draft.updated_at)}`
        : 'Not published yet: the date is set when you mark it published.'}
    </p>
  )
}

/** Keyword row, byline and dates: above the page, from data, never written by the AI. */
export function DraftPageHeader({ draft }: { draft: ContentDraft }): JSX.Element {
  return (
    <div className="flex flex-col gap-2">
      <KeywordRow draft={draft} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Byline draft={draft} />
        <Dates draft={draft} />
      </div>
    </div>
  )
}
