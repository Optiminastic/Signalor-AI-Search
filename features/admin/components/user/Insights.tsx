import Link from 'next/link'
import type { ReactNode } from 'react'

import { Card, CardHead, Empty, Pill } from '@/features/admin/components/ui'
import { fmtDate, fmtDateTime, titleCase } from '@/features/admin/lib/format'
import type { BrandInsight, UserDetail } from '@/features/admin/lib/types'

function Row({ label, children }: { label: string; children: ReactNode }): ReactNode {
  return (
    <div className="border-line-soft flex items-baseline justify-between gap-3 border-t py-1.5 text-[13px] first:border-t-0">
      <dt className="text-ink-3 flex-none">{label}</dt>
      <dd className="text-ink min-w-0 truncate text-right font-medium">{children}</dd>
    </div>
  )
}

/** Shortcuts to what staff do most on this page. Every change is still audited by its own endpoint. */
export function QuickActions({ email }: { email: string }): ReactNode {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={`mailto:${email}`} className="btn btn-sm">
        Email customer
      </a>
      <Link href="#change-limit" className="btn btn-sm">
        Grant credits
      </Link>
      <Link href="#staff-notes" className="btn btn-sm">
        Add note
      </Link>
    </div>
  )
}

function Step({ label, done }: { label: string; done: boolean }): ReactNode {
  return (
    <li className="flex items-center gap-2 text-[13px]">
      <span
        aria-hidden="true"
        className={`grid size-4 flex-none place-items-center rounded-full text-[10px] ${
          done ? 'bg-success text-white' : 'border-control border'
        }`}
      >
        {done ? '✓' : ''}
      </span>
      <span className={done ? 'text-ink' : 'text-ink-2'}>{label}</span>
      <span className="sr-only">{done ? 'done' : 'not done'}</span>
    </li>
  )
}

function Integrations({ b }: { b: BrandInsight }): ReactNode {
  if (!b.integrations.length)
    return <p className="text-ink-3 text-[12px]">No integrations connected.</p>
  return (
    <div className="flex flex-wrap gap-1.5">
      {b.integrations.map(i => (
        <Pill key={i.provider} tone={i.active ? 'good' : 'bad'}>
          {i.label}
          {i.active ? '' : ' · disconnected'}
        </Pill>
      ))}
    </div>
  )
}

/** The dashboard's Getting started checklist per brand, plus what's connected. */
export function Setup({ d }: { d: UserDetail }): ReactNode {
  const brands = d.insights.brands
  return (
    <Card>
      <CardHead title="Setup & activation" action="Same checklist the customer sees" />
      {!brands.length ? (
        <Empty>No brands yet, so nothing to set up.</Empty>
      ) : (
        <div className="space-y-4">
          {brands.map(b => (
            <div
              key={b.slug}
              className="border-line-soft border-t pt-3 first:border-t-0 first:pt-0"
            >
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-ink truncate text-[14px] font-medium">{b.name}</span>
                <span className="text-ink-3 text-[12px] tabular-nums">
                  {b.setup.done} of {b.setup.total} done
                </span>
              </div>
              <ul className="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {b.setup.steps.map(s => (
                  <Step key={s.id} label={s.label} done={s.done} />
                ))}
              </ul>
              <Integrations b={b} />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

function change(now: number | null, before: number | null, unit = ''): string {
  if (now === null) return '–'
  const value = `${Math.round(now)}${unit}`
  if (before === null) return value
  const diff = Math.round(now - before)
  return diff === 0 ? `${value} (no change)` : `${value} (${diff > 0 ? '+' : ''}${diff}${unit})`
}

function BrandUsage({ b }: { b: BrandInsight }): ReactNode {
  const u = b.usage
  const r = b.results
  return (
    <div className="border-line-soft border-t pt-3 first:border-t-0 first:pt-0">
      <div className="text-ink mb-1 truncate text-[14px] font-medium">{b.name}</div>
      <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        <div>
          <Row label="Analyses, last 30 days">
            {u.runs_30d} <span className="text-ink-3 font-normal">(was {u.runs_prev_30d})</span>
          </Row>
          <Row label="Prompts tracked">{r.prompts_tracked}</Row>
          <Row label="Actions done / verified">
            {u.actions_done} / {u.actions_verified}
            <span className="text-ink-3 font-normal"> · {u.actions_open} open</span>
          </Row>
          <Row label="Growth agent">{u.growth_agent ? titleCase(u.growth_agent) : 'Off'}</Row>
        </div>
        <div>
          <Row label="Visibility score">{change(r.score, r.score_30d_ago)}</Row>
          <Row label="Since first analysis">{change(r.score, r.first_score)}</Row>
          <Row label="AI mention rate">{change(r.mention_rate, r.mention_rate_first, '%')}</Row>
        </div>
      </dl>
    </div>
  )
}

/** What they use, and whether it's working: the evidence for renewals. */
export function UsageResults({ d }: { d: UserDetail }): ReactNode {
  const brands = d.insights.brands
  return (
    <Card>
      <CardHead title="Usage & results" action="Score change vs 30 days ago" />
      {!brands.length ? (
        <Empty>No brands yet.</Empty>
      ) : (
        <div className="space-y-3">
          {brands.map(b => (
            <BrandUsage key={b.slug} b={b} />
          ))}
        </div>
      )}
    </Card>
  )
}

const PROBLEM_LABEL: Record<string, string> = {
  analysis: 'Analysis',
  autofix: 'Auto-fix',
  integration: 'Integration',
  payment: 'Payment',
}

/** Failures from the last 90 days, newest first, so support doesn't dig through logs. */
export function Problems({ d }: { d: UserDetail }): ReactNode {
  const problems = d.insights.problems
  return (
    <Card>
      <CardHead title="Problems" action="Last 90 days" />
      {!problems.length ? (
        <Empty>No failures in the last 90 days.</Empty>
      ) : (
        <ul>
          {problems.map((p, i) => (
            <li
              key={`${p.kind}-${p.at}-${i}`}
              className="border-line-soft border-t py-2 first:border-t-0"
            >
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex min-w-0 items-center gap-2">
                  <Pill tone="bad">{PROBLEM_LABEL[p.kind] ?? titleCase(p.kind)}</Pill>
                  <span className="text-ink truncate font-medium">{p.text}</span>
                  {p.brand ? <span className="text-ink-3 truncate">· {p.brand}</span> : null}
                </span>
                <span className="text-ink-3 flex-none text-[12px]">{fmtDateTime(p.at)}</span>
              </div>
              {p.detail ? (
                <p className="text-ink-2 mt-1 text-[12px] break-words">{p.detail}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function BillingRisk({ d }: { d: UserDetail }): ReactNode {
  const b = d.insights.billing
  return (
    <Card>
      <CardHead title="Billing risk" />
      <dl>
        <Row label="Next renewal">{b.renews_at ? fmtDate(b.renews_at) : '–'}</Row>
        <Row label="Last payment">{b.last_payment_at ? fmtDate(b.last_payment_at) : '–'}</Row>
        <Row label="Failed payments">
          {b.failed_payments_30d ? (
            <Pill tone="bad">{b.failed_payments_30d} in 30 days</Pill>
          ) : (
            `${b.failed_payments_total} total`
          )}
        </Row>
        <Row label="Refunds">{b.refunds}</Row>
      </dl>
    </Card>
  )
}

export function Source({ d }: { d: UserDetail }): ReactNode {
  const { referral, leads } = d.insights.source
  return (
    <Card>
      <CardHead title="Where they came from" />
      {!referral && !leads.length ? (
        <p className="text-ink-3 text-[13px]">No referral or lead form on record.</p>
      ) : (
        <dl>
          {referral ? (
            <Row label="Referred by">
              {referral.referrer_email}
              <span className="text-ink-3 font-normal"> · {titleCase(referral.status)}</span>
            </Row>
          ) : null}
          {leads.map(l => (
            <Row key={`${l.kind}-${l.created_at}`} label={`${titleCase(l.kind)} lead`}>
              <Link href={`/leads?kind=${l.kind}`} className="hover:underline">
                {fmtDate(l.created_at)} · {titleCase(l.status)}
              </Link>
            </Row>
          ))}
        </dl>
      )}
    </Card>
  )
}
