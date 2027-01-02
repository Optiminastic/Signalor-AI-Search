'use client'

import Link from 'next/link'

import { previewDaysLeft, previewText } from '@/features/catalyst/preview-days'
import { useSubscription } from '@/hooks/useAccountSettings'
import { Lock } from '@/lib/icons'
import { routes } from '@/lib/routes'

/** On every dashboard page while an unpaid account's full results are open: how long is left. */
export function PreviewBanner(): JSX.Element | null {
  const { data } = useSubscription()
  const days = previewDaysLeft(data?.preview_ends_at, new Date())
  if (days === 0) return null
  return (
    <div
      role="status"
      className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-hover)] px-3 py-2 text-[13px] text-[var(--cat-ink)]"
    >
      <Lock size={15} aria-hidden className="shrink-0 text-[var(--cat-ink-2)]" />
      <span className="min-w-0 flex-1 basis-56">
        {previewText(days)} After that, most of them lock until you choose a plan.
      </span>
      <Link
        href={routes.pricing}
        className="ml-auto rounded-md border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-2.5 py-1 text-[12.5px] font-medium transition-colors hover:bg-[var(--cat-card-border)]"
      >
        See plans
      </Link>
    </div>
  )
}
