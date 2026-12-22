import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { AcknowledgeButton, RunChecksButton } from '@/features/admin/components/AlertButtons'
import { Card, Empty, PageHeader, Pill } from '@/features/admin/components/ui'
import { WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtDateTime, fmtRelative } from '@/features/admin/lib/format'
import type { Alert, AlertList } from '@/features/admin/lib/types'

export const metadata = { title: 'Alerts' }
export const dynamic = 'force-dynamic'

const TONE = { critical: 'bad', warning: 'warn', info: 'neutral' } as const
const LABEL = { critical: 'Critical', warning: 'Warning', info: 'Info' } as const

function Row({ a, open }: { a: Alert; open: boolean }): ReactNode {
  return (
    <li className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone={TONE[a.severity]}>{LABEL[a.severity]}</Pill>
          <span className="text-ink text-[13px] font-medium">{a.title}</span>
        </div>
        {a.detail ? <p className="text-ink-2 mt-1 text-[13px]">{a.detail}</p> : null}
        <p className="text-ink-3 mt-1 text-[12px]">
          {open
            ? `Since ${fmtRelative(a.first_seen_at)} · last seen ${fmtRelative(a.last_seen_at)}`
            : `${fmtDateTime(a.first_seen_at)} to ${fmtDateTime(a.resolved_at)}`}
          {a.acknowledged_at ? ` · acknowledged by ${a.acknowledged_by}` : ''}
        </p>
      </div>
      <div className="flex flex-none items-center gap-2 sm:self-center">
        {a.link ? (
          <Link href={a.link} aria-label={`View: ${a.title}`} className="btn btn-sm">
            View
            <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" className="btn-arrow" />
          </Link>
        ) : null}
        {open && !a.acknowledged_at ? <AcknowledgeButton id={a.id} title={a.title} /> : null}
      </div>
    </li>
  )
}

export default async function AlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>
}): Promise<ReactNode> {
  const state = (await searchParams).state === 'resolved' ? 'resolved' : 'open'
  const data = await api<AlertList>('/alerts/', { query: { state } })
  const open = state === 'open'
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Alerts"
        sub={
          data.last_checked_at
            ? `Checked every 15 minutes. Last check ${fmtRelative(data.last_checked_at)}. Alerts close by themselves when the problem clears.`
            : 'Checked every 15 minutes. Alerts close by themselves when the problem clears.'
        }
        actions={
          <>
            <WindowTabs
              basePath="/alerts"
              param="state"
              current={state}
              label="Alert state"
              options={[
                { value: 'open', label: 'Open' },
                { value: 'resolved', label: 'Resolved' },
              ]}
            />
            <RunChecksButton />
          </>
        }
      />
      <Card className="!p-0">
        {data.results.length === 0 ? (
          <div className="p-3">
            <Empty>
              {open
                ? 'No open alerts. Everything the checks watch is fine.'
                : 'No resolved alerts yet.'}
            </Empty>
          </div>
        ) : (
          <ul className="divide-line-soft divide-y">
            {data.results.map(a => (
              <Row key={a.id} a={a} open={open} />
            ))}
          </ul>
        )}
      </Card>
      <p className="text-ink-3 text-[12px]">
        Rules: services down, stuck or failing analyses, low provider credit, Growth Agent problems,
        failed renewals, customers costing more than they pay, and customers blocked by limits 3+
        times in a day. New warning and critical alerts are emailed to{' '}
        <code className="font-mono">ADMIN_CONSOLE_ALERT_EMAILS</code> if set.
      </p>
    </div>
  )
}
