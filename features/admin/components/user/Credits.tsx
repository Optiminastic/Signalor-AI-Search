import Link from 'next/link'
import type { ReactNode } from 'react'

import { BarMeter } from '@/features/admin/components/BarMeter'
import { Card, CardHead, Notice, Pill } from '@/features/admin/components/ui'
import { fmtDate, fmtNumber, fmtUsd } from '@/features/admin/lib/format'
import type { Meter, Usage } from '@/features/admin/lib/types'

function amount(value: number | null, unit: Meter['unit']): string {
  if (value === null) return 'Unlimited'
  return unit === 'usd' ? fmtUsd(value) : fmtNumber(value)
}

function MeterRow({ m, adjustHref }: { m: Meter; adjustHref?: string }): ReactNode {
  const over = m.pct !== null && m.pct >= 100
  return (
    <div className="border-line-soft grid grid-cols-1 items-center gap-x-4 gap-y-1 border-t py-2.5 first:border-t-0 md:grid-cols-[1.3fr_1fr_1.4fr]">
      <div className="min-w-0">
        <div className="text-ink flex items-center gap-1.5 text-[13px]">
          <span className="truncate">{m.label}</span>
          {m.override ? <Pill tone="brand">Override</Pill> : null}
          {adjustHref ? (
            <Link
              href={adjustHref}
              scroll={false}
              className="text-primary-ink ml-auto text-[12px] font-medium hover:underline md:ml-1"
            >
              Adjust
            </Link>
          ) : null}
        </div>
        <div className="text-ink-3 truncate text-[12px]">{m.window}</div>
      </div>
      <div className="text-[13px] tabular-nums">
        <span className={`font-bold ${over ? 'text-danger' : 'text-ink'}`}>
          {amount(m.used, m.unit)}
        </span>
        <span className="text-ink-3"> / {amount(m.limit, m.unit)}</span>
        {m.remaining !== null ? (
          <div className="text-ink-3 text-[12px]">{amount(m.remaining, m.unit)} left</div>
        ) : null}
      </div>
      <div className="min-w-0">
        {m.limit === null ? (
          <span className="text-ink-3 text-[12px]">No cap</span>
        ) : (
          <BarMeter pct={m.pct} label={`${m.label}: ${m.pct}% used`} />
        )}
        {m.override ? (
          <div className="text-ink-3 mt-1 truncate text-[12px]" title={m.override.reason}>
            Plan: {amount(m.plan_limit, m.unit)} ·{' '}
            {m.override.expires_at ? `until ${fmtDate(m.override.expires_at)}` : 'no expiry'}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function BrandGroup({
  brand,
  meters,
  adjust,
}: {
  brand: string
  meters: Meter[]
  adjust: (key: string) => string | undefined
}): ReactNode {
  return (
    <div className="mt-3">
      <div className="text-ink-3 text-[11px] font-semibold tracking-wider uppercase">
        Per brand · {brand}
      </div>
      {meters.map(m => (
        <MeterRow key={`${m.key}-${m.brand}`} m={m} adjustHref={adjust(m.key)} />
      ))}
    </div>
  )
}

export function Credits({ usage, basePath }: { usage: Usage; basePath: string }): ReactNode {
  const adjust = (key: string): string | undefined =>
    usage.is_internal ? undefined : `${basePath}?limit=${key}#change-limit`
  const account = usage.meters.filter(m => m.scope === 'account')
  const byBrand = new Map<string, Meter[]>()
  for (const m of usage.meters.filter(x => x.scope === 'brand')) {
    byBrand.set(m.brand, [...(byBrand.get(m.brand) ?? []), m])
  }
  const regen = usage.regenerations_per_fix
  return (
    <Card>
      <CardHead
        title="Credits & usage"
        action={`Regenerations per fix: ${regen.limit === null ? 'unlimited' : regen.limit}${regen.override ? ' (override)' : ''}`}
      />
      {usage.is_internal ? (
        <div className="mb-2">
          <Notice tone="info">Internal account: every limit is unlimited.</Notice>
        </div>
      ) : null}
      {!usage.enforced ? (
        <div className="mb-2">
          <Notice>
            Plan limits are switched off on this backend (ENFORCE_PLAN_LIMITS). Usage is counted but
            nothing is blocked.
          </Notice>
        </div>
      ) : null}
      {account.map(m => (
        <MeterRow key={m.key} m={m} adjustHref={adjust(m.key)} />
      ))}
      {[...byBrand.entries()].map(([brand, meters]) => (
        <BrandGroup key={brand} brand={brand} meters={meters} adjust={adjust} />
      ))}
    </Card>
  )
}
