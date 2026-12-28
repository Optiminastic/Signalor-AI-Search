'use client'

import Link from 'next/link'

import { CancelPlanButton } from '@/features/site/components/settings/cancel-plan-button'
import { useInvoices, useSubscription } from '@/hooks/useAccountSettings'
import type { Invoice, Subscription } from '@/lib/api/payments'
import { formatDate } from '@/lib/format'

import { nextDate, planPrice, planStatus } from '../shared/plan-words'
import { SOLID_BUTTON } from '../shared/settings-styles'
import { SettingsState } from '../shared/SettingsState'
import { StatusChip } from '../shared/StatusChip'

function Fact({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div>
      <p className="text-[12px] text-[var(--cat-ink-3)]">{label}</p>
      <p className="mt-0.5 text-[14px] font-semibold text-[var(--cat-ink)]">{value}</p>
    </div>
  )
}

interface PlanFactsProps {
  sub: Subscription
  invoices: Invoice[] | undefined
}

function PlanFacts({ sub, invoices }: PlanFactsProps): JSX.Element {
  const status = planStatus(sub)
  const next = nextDate(sub)
  return (
    <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
      <div>
        <p className="text-[12px] text-[var(--cat-ink-3)]">Your plan</p>
        <p className="flex items-center gap-2">
          <span className="text-[24px] leading-tight font-bold tracking-tight text-[var(--cat-ink)]">
            {sub.is_active ? sub.plan_label : 'None'}
          </span>
          <StatusChip tone={status.tone}>{status.text}</StatusChip>
        </p>
      </div>
      {sub.is_active && (
        <>
          <Fact label="Price" value={planPrice(sub, invoices)} />
          <Fact label={next.label} value={next.value} />
        </>
      )}
      {sub.customer_since && <Fact label="Customer since" value={formatDate(sub.customer_since)} />}
    </div>
  )
}

/** The plan at the top of Plan & usage: price, next payment, change and cancel. */
export function PlanStrip(): JSX.Element {
  const { data: sub, isError } = useSubscription()
  const { data: invoices } = useInvoices()
  const end = sub?.current_period_end ? formatDate(sub.current_period_end) : null
  return (
    <section className="cat-card-edge rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] pt-4">
      <SettingsState what="plan" isError={isError} ready={Boolean(sub)}>
        {sub && (
          <div className="flex flex-wrap items-start justify-between gap-4 px-5 pb-4">
            <PlanFacts sub={sub} invoices={invoices} />
            <div className="flex flex-wrap items-start gap-2 [&>button]:mt-0!">
              <CancelPlanButton sub={sub} endDate={end} />
              <Link href="/pricing" className={SOLID_BUTTON}>
                {sub.is_active ? 'Change plan' : 'See plans'}
              </Link>
            </div>
          </div>
        )}
      </SettingsState>
    </section>
  )
}
