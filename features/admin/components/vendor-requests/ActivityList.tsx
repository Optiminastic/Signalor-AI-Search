import type { ReactNode } from 'react'

import { Empty, Pill } from '@/features/admin/components/ui'
import { fmtDateTime } from '@/features/admin/lib/format'
import type { VendorActivityRow } from '@/features/admin/lib/types'

const ACTOR: Record<
  VendorActivityRow['actor'],
  { label: string; tone: 'brand' | 'neutral' | 'good' }
> = {
  vendor: { label: 'Vendor', tone: 'brand' },
  staff: { label: 'Staff', tone: 'good' },
  system: { label: 'System', tone: 'neutral' },
}

type Change = { from: string; to: string }

const FIELD: Record<string, string> = {
  vendor_status: 'status',
  live_url: 'live link',
  published_on: 'publish date',
  vendor_note: 'note',
}

function describe(a: VendorActivityRow): string {
  const d = a.detail
  const order = d.order ? ` · order #${String(d.order)}` : ''
  if (a.action === 'item_updated' && d.changes) {
    const parts = Object.entries(d.changes as Record<string, Change>).map(
      ([k, c]) => `${FIELD[k] ?? k}: ${c.from || '–'} → ${c.to || '–'}`,
    )
    return `${parts.join('; ')}${order}`
  }
  if (a.action === 'link_checked') return `${String(d.detail ?? d.result ?? '')}${order}`
  if (a.action === 'item_sent_back' || a.action === 'item_approved')
    return `${d.note ? `“${String(d.note)}”` : ''}${order}${d.order_delivered ? ' · order delivered' : ''}`
  if (a.action === 'email_sent' || a.action === 'email_failed')
    return `${String(d.to ?? '')}${d.reason ? ` · ${String(d.reason)}` : ''}`
  if (a.action === 'contact_changed') return `${String(d.from || '–')} → ${String(d.to || '–')}`
  if (a.action === 'request_sent') return `${String(d.orders ?? '')} order(s)`
  if (a.action === 'link_opened') return d.first ? 'First visit' : 'Visited again'
  return d.reason ? String(d.reason) : ''
}

/** Newest first. Rows are never edited or deleted. */
export function ActivityList({ rows }: { rows: VendorActivityRow[] }): ReactNode {
  if (!rows.length) return <Empty>Nothing yet. Activity appears once a request is sent.</Empty>
  return (
    <ul>
      {rows.map(a => (
        <li
          key={a.id}
          className="border-line-soft flex flex-wrap items-start gap-x-3 gap-y-1 border-t py-2 text-[13px] first:border-t-0"
        >
          <span className="text-ink-3 w-[150px] flex-none text-[12px] tabular-nums">
            {fmtDateTime(a.at)}
          </span>
          <Pill tone={ACTOR[a.actor].tone}>{ACTOR[a.actor].label}</Pill>
          <span className="min-w-0 flex-1">
            <span className="text-ink font-medium">{a.label}</span>
            {a.request_id ? <span className="text-ink-3"> · request #{a.request_id}</span> : null}
            {a.actor_email ? <span className="text-ink-3"> · {a.actor_email}</span> : null}
            {describe(a) ? (
              <span className="text-ink-2 block [overflow-wrap:anywhere]">{describe(a)}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  )
}
