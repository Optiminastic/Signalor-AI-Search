import type { ReactNode } from 'react'

import { Card, CardHead, Empty, Pill, statusTone } from '@/features/admin/components/ui'
import { fmtDate, fmtGbp, fmtRelative, fmtUsd, titleCase } from '@/features/admin/lib/format'
import type { UserDetail } from '@/features/admin/lib/types'

import { PhoneReveal } from './PhoneReveal'

function Field({ label, children }: { label: string; children: ReactNode }): ReactNode {
  return (
    <div className="border-line-soft flex items-baseline justify-between gap-3 border-t py-1.5 text-[13px] first:border-t-0">
      <dt className="text-ink-3 flex-none">{label}</dt>
      <dd className="text-ink min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  )
}

export function Profile({ d }: { d: UserDetail }): ReactNode {
  const p = d.profile
  return (
    <Card>
      <CardHead title="Account" />
      <dl>
        <Field label="Type">
          {p.account_type === 'agency'
            ? `Agency${p.agency_name ? ` · ${p.agency_name}` : ''}`
            : 'Individual / brand'}
        </Field>
        {p.job_role ? <Field label="Role">{p.job_role}</Field> : null}
        <Field label="Signed up">{fmtDate(p.signed_up_at)}</Field>
        <Field label="Last active">{fmtRelative(p.last_active_at)}</Field>
        <Field label="Email verified">
          {p.email_verified === null ? 'Unknown' : p.email_verified ? 'Yes' : 'No'}
        </Field>
        {p.phone_masked ? (
          <Field label="Phone">
            <PhoneReveal email={p.email} masked={p.phone_masked} />
          </Field>
        ) : null}
        <Field label="Lifetime AI spend">{fmtUsd(d.lifetime_llm_spend_usd)}</Field>
      </dl>
    </Card>
  )
}

export function Subscription({ d }: { d: UserDetail }): ReactNode {
  const s = d.subscription
  return (
    <Card>
      <CardHead title="Subscription" />
      {!s ? (
        <Empty>
          {d.profile.is_internal
            ? 'Internal account, no subscription needed.'
            : 'Never subscribed.'}
        </Empty>
      ) : (
        <dl>
          <Field label="Plan">{s.plan_label}</Field>
          <Field label="Status">
            <Pill tone={statusTone(s.status)}>{titleCase(s.status)}</Pill>
          </Field>
          <Field label="List price">{s.price_gbp ? `${fmtGbp(s.price_gbp)} / month` : '–'}</Field>
          <Field label={s.is_active ? 'Renews' : 'Period ended'}>
            {fmtDate(s.current_period_end)}
          </Field>
          <Field label="Customer since">{fmtDate(s.created_at)}</Field>
          {s.deactivated_at ? <Field label="Deactivated">{fmtDate(s.deactivated_at)}</Field> : null}
        </dl>
      )}
    </Card>
  )
}
