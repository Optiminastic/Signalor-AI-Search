import { Chip, type ChipColor } from '@/components/base/badges/chip'
import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import type { BrandProfile } from '@/lib/api/brand-profile'
import { formatDate } from '@/lib/format'
import { BadgeCheck, XCircle } from '@/lib/icons'

function statusStyle(status: string): { label: string; color: ChipColor; hint: string } {
  if (status === 'approved') {
    return { label: 'Approved', color: 'lime', hint: 'Used in every AI request for this brand.' }
  }
  if (status === 'rejected') {
    return { label: 'Rejected', color: 'rose', hint: 'Not used. Fix the fields, then approve.' }
  }
  return {
    label: 'Needs review',
    color: 'yellow',
    hint: 'Check the facts below. Only an approved profile is used in AI requests.',
  }
}

/** Profile status with Approve / Reject. */
export function ProfileReviewBar({
  profile,
  busy,
  onReview,
}: {
  profile: BrandProfile
  busy: boolean
  onReview: (decision: 'approve' | 'reject') => void
}): JSX.Element {
  const badge = statusStyle(profile.status)
  const verified = profile.last_verified_at ? formatDate(profile.last_verified_at) : null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--cat-border)] bg-[var(--cat-card)] px-4 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--cat-ink-3)]">
          <Chip variant="subtle" color={badge.color}>
            {badge.label}
          </Chip>
          <span>Confidence {Math.round((profile.confidence ?? 0) * 100)}%</span>
          {verified && <span>· Checked {verified}</span>}
        </div>
        <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">{badge.hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onReview('reject')}
          disabled={busy}
          className="inline-flex h-[34px] items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] disabled:opacity-50"
        >
          <XCircle size={16} strokeWidth={2.2} />
          Reject
        </button>
        <PrimaryButton icon={BadgeCheck} onClick={() => onReview('approve')} disabled={busy}>
          Approve
        </PrimaryButton>
      </div>
    </div>
  )
}
