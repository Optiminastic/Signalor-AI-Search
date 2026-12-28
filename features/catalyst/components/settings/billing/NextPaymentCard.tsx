'use client'

import { Draw } from '@/features/catalyst/components/Draw'
import { useInvoices, useSubscription } from '@/hooks/useAccountSettings'
import type { Invoice, Subscription } from '@/lib/api/payments'
import { formatShortDate } from '@/lib/format'

import { lastPayment, nextDate, planPrice } from '../shared/plan-words'
import { daysUntil } from '../shared/settings-dates'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'
import { Ticks } from '../shared/Ticks'

const MONTH_DAYS = 30

function Period({ start, end }: { start: string; end: string }): JSX.Element {
  const length = Math.max(1, daysUntil(end, new Date(start)))
  const passed = Math.min(100, Math.max(0, (1 - daysUntil(end) / length) * 100))
  return (
    <Draw name="period" className="mt-3">
      <Ticks percent={passed} />
      <p className="mt-1.5 flex justify-between text-[12px] text-[var(--cat-ink-3)]">
        <span>{formatShortDate(start)}</span>
        <span>{formatShortDate(end)}</span>
      </p>
    </Draw>
  )
}

/** The current month started with the last payment; without one, count back from its end. */
function periodStart(end: string, invoices: Invoice[] | undefined): string {
  const paid = lastPayment(invoices)?.created_at
  const back = new Date(Date.parse(end) - MONTH_DAYS * 86_400_000).toISOString()
  return paid && paid < end && paid > back ? paid : back
}

function basis(sub: Subscription, invoices: Invoice[] | undefined): string {
  if (sub.cancel_at_period_end) return 'Nothing more will be charged.'
  return lastPayment(invoices)
    ? 'The same as your last payment.'
    : 'The plan price. Tax may be added.'
}

function PaymentBody({ sub, invoices }: PaymentBodyProps): JSX.Element {
  const next = nextDate(sub)
  const end = sub.current_period_end
  if (!sub.is_active || !end) {
    return (
      <p className="text-[13px] text-[var(--cat-ink-3)]">
        {sub.is_active ? 'Your plan has no payments.' : 'No plan, so nothing is due.'}
      </p>
    )
  }
  const amount = sub.cancel_at_period_end
    ? 'None'
    : planPrice(sub, invoices).replace(' / month', '')
  return (
    <>
      <p className="text-[26px] leading-tight font-bold tracking-tight text-[var(--cat-ink)]">
        {amount}
      </p>
      <p className="mt-0.5 text-[13px] text-[var(--cat-ink-2)]">
        {next.label === 'Next payment' ? 'On' : `${next.label}:`} {next.value}
      </p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">{basis(sub, invoices)}</p>
      {sub.status !== 'trialing' && <Period start={periodStart(end, invoices)} end={end} />}
    </>
  )
}

interface PaymentBodyProps {
  sub: Subscription
  invoices: Invoice[] | undefined
}

/** What is charged next, and when. */
export function NextPaymentCard(): JSX.Element {
  const { data: sub, isError } = useSubscription()
  const invoices = useInvoices()
  const ready = Boolean(sub) && !invoices.isLoading
  return (
    <SettingsCard title="Next payment" flush>
      <SettingsState what="next payment" isError={isError} ready={ready}>
        <div className="px-5 pb-4">{sub && <PaymentBody sub={sub} invoices={invoices.data} />}</div>
      </SettingsState>
    </SettingsCard>
  )
}
