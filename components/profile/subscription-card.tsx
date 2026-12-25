'use client'

import Link from 'next/link'

import { CancelPlanButton } from '@/features/site/components/settings/cancel-plan-button'
import { useBillingData } from '@/features/site/hooks/useBillingData'
import type { SubscriptionStatus } from '@/features/site/lib/api/payments'
import { billingStatusBadge, billingStatusLine } from '@/features/site/lib/trial-copy'
import { formatDate } from '@/lib/format'
import { ArrowUpRight } from '@/lib/icons'

import { SectionCard } from './section-card'

function statusTone(status: string): string {
  if (status === 'active' || status === 'trialing') return 'bg-[#047857]/10 text-[#047857]'
  if (status === 'past_due') return 'bg-[#b45309]/10 text-[#b45309]'
  return 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]'
}

function summary(sub: SubscriptionStatus | null, renewal: string | null): string {
  if (sub) {
    const line = billingStatusLine(sub, renewal)
    if (line) return line
    if (sub.is_active && renewal) return `Renews on ${renewal}`
  }
  return 'No active subscription. Pick a plan to unlock the full platform.'
}

/** The subscription: plan, status, renewal or trial end, change plan and self-serve cancel. */
export function SubscriptionCard(): JSX.Element {
  const { sub, loading } = useBillingData()
  const renewal = sub?.current_period_end ? formatDate(sub.current_period_end) : null
  return (
    <SectionCard
      title="Subscription"
      description="Your plan and when it renews."
      action={
        <Link
          href="/pricing"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[12px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)]"
        >
          {sub?.is_active ? 'Change plan' : 'See plans'}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {loading ? (
        <p className="text-[13px] text-[var(--cat-ink-3)]">Loading your plan…</p>
      ) : (
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xl font-semibold tracking-tight text-[var(--cat-ink)]">
              {sub?.plan_label || 'Free'}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${statusTone(sub?.status ?? 'none')}`}
            >
              {sub?.status ? billingStatusBadge(sub) : 'No subscription'}
            </span>
          </div>
          <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">{summary(sub, renewal)}</p>
          {sub ? <CancelPlanButton sub={sub} endDate={renewal} /> : null}
        </div>
      )}
    </SectionCard>
  )
}
