import { ExternalLink, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { BarMeter } from '@/features/admin/components/BarMeter'
import { HealthPill } from '@/features/admin/components/HealthPill'
import { Card, PageHeader } from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { fmtDateTime } from '@/features/admin/lib/format'
import type { ProviderBalance, ProviderBalances } from '@/features/admin/lib/types'

export const metadata = { title: 'Provider credits' }
export const dynamic = 'force-dynamic'

const ORDER: Record<ProviderBalance['status'], number> = {
  down: 0,
  warn: 1,
  unknown: 2,
  ok: 3,
  unconfigured: 4,
}

function ProviderCard({ p }: { p: ProviderBalance }): ReactNode {
  const pct = p.remaining !== null && p.limit ? (p.remaining / p.limit) * 100 : null
  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div className="text-ink min-w-0 text-[13px] font-medium">{p.label}</div>
        <HealthPill status={p.status} />
      </div>
      <div
        className={`display text-[22px] tabular-nums ${p.configured ? 'text-ink' : 'text-ink-3'}`}
      >
        {p.summary}
      </div>
      {pct !== null ? (
        <BarMeter pct={pct} bars={32} label={`${p.label}: ${pct.toFixed(0)}% left`} />
      ) : null}
      {p.detail ? <div className="text-ink-3 text-[12px]">{p.detail}</div> : null}
      {p.dashboard ? (
        <a
          href={p.dashboard}
          target="_blank"
          rel="noreferrer noopener"
          className="text-ink-2 hover:text-ink mt-auto inline-flex items-center gap-1 text-[12px] font-medium"
        >
          Open billing dashboard <ExternalLink size={12} strokeWidth={1.8} aria-hidden="true" />
        </a>
      ) : null}
    </Card>
  )
}

export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ refresh?: string }>
}): Promise<ReactNode> {
  const refresh = (await searchParams).refresh === '1'
  const data = await api<ProviderBalances>('/providers/', {
    query: { refresh: refresh ? 1 : undefined },
  })
  const rows = [...data.providers].sort((a, b) => ORDER[a.status] - ORDER[b.status])
  const low = rows.filter(p => p.status === 'warn' || p.status === 'down').length
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Provider credits"
        sub={
          <>
            Balances read from each provider&apos;s own API at {fmtDateTime(data.checked_at)}, kept
            for 10 minutes. {low ? `${low} running low.` : ''}
          </>
        }
        actions={
          <Link href="/providers?refresh=1" prefetch={false} className="btn">
            <RefreshCw size={14} strokeWidth={1.8} aria-hidden="true" />
            Check now
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(p => (
          <ProviderCard key={p.key} p={p} />
        ))}
      </div>
      <p className="text-ink-3 text-[12px]">
        Warning levels: under $50 left on OpenRouter, $25 on DataForSEO, 50 Hunter searches, or 10%
        of ScrapingBee credits. Apollo and Resend have no balance API, so check their dashboards.
      </p>
    </div>
  )
}
