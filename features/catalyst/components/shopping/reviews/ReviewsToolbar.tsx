'use client'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { relativeTime } from '@/features/catalyst/live-visitors'
import type { Reviews } from '@/lib/api/reviews'
import { RefreshCw } from '@/lib/icons'

interface ReviewsToolbarProps {
  data: Reviews
  running: boolean
  onRefresh: () => void
}

function status(data: Reviews, running: boolean): string {
  if (running) return 'Fetching your newest reviews… results arrive within a few minutes.'
  const at = data.last_refresh?.created_at
  return at
    ? `Updated ${relativeTime(at)} · newest 50 Google and 40 Trustpilot reviews`
    : 'Not refreshed yet'
}

/** Title, freshness and the refresh button for Shopping > Reviews. */
export function ReviewsToolbar({ data, running, onRefresh }: ReviewsToolbarProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-[var(--cat-ink)]">Reviews and ratings</h2>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]" aria-live="polite">
          {status(data, running)}
        </p>
      </div>
      <PrimaryButton icon={RefreshCw} onClick={onRefresh} disabled={running || !data.configured}>
        Refresh
      </PrimaryButton>
    </div>
  )
}
