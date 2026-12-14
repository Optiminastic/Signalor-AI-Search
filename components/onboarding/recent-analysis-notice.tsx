'use client'

import Link from 'next/link'

import { routes } from '@/lib/routes'

interface RecentAnalysisNoticeProps {
  site: string
  /** When the next analysis is allowed (ISO, UTC). */
  retryAt: string
  onOpenDashboard: () => void
}

function formatRetry(retryAt: string): string {
  const date = new Date(retryAt)
  if (Number.isNaN(date.getTime())) return 'tomorrow'
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

/** Launch was refused because the brand was analysed in the last 24 hours. */
export function RecentAnalysisNotice({
  site,
  retryAt,
  onOpenDashboard,
}: RecentAnalysisNoticeProps): JSX.Element {
  return (
    <div
      role="status"
      className="space-y-3 rounded-xl border border-neutral-200 bg-white p-4 text-center"
    >
      <p className="text-foreground text-[13px] font-medium">
        {site} was analysed in the last 24 hours.
      </p>
      <p className="text-xs leading-relaxed text-neutral-500">
        Its results are on your dashboard. You can run a new analysis from there after{' '}
        {formatRetry(retryAt)}.
      </p>
      <Link
        href={routes.dashboard}
        onClick={onOpenDashboard}
        className="auth-cta-btn flex h-10 w-full items-center justify-center rounded-md text-[15px] font-medium text-white"
      >
        Go to dashboard
      </Link>
    </div>
  )
}
