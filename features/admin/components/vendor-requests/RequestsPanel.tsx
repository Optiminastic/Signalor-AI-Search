import Link from 'next/link'
import type { ReactNode } from 'react'

import { Card, CardHead, Empty, Pill, TableCard, td, th, tr } from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { fmtDate, fmtRelative } from '@/features/admin/lib/format'
import type {
  VendorActivityPage,
  VendorRequestList,
  VendorRequestSummary,
} from '@/features/admin/lib/types'

import { ActivityList } from './ActivityList'
import { ContactForm } from './ContactForm'
import { REQUEST_STATE } from './labels'

function Progress({ r }: { r: VendorRequestSummary }): ReactNode {
  const c = r.counts
  return (
    <span className="tabular-nums">
      {c.submitted} of {c.total} sent in
      <span className="text-ink-3">
        {' '}
        · {c.verified} verified · {c.approved} approved
      </span>
    </span>
  )
}

function RequestRow({ r, base }: { r: VendorRequestSummary; base: string }): ReactNode {
  const state = REQUEST_STATE[r.state]
  return (
    <tr className={tr}>
      <td className={td}>
        <Link href={`${base}/requests/${r.id}`} className="font-medium hover:underline">
          #{r.id} · {fmtDate(r.created_at)}
        </Link>
      </td>
      <td className={td}>
        <Pill tone={state.tone}>{state.label}</Pill>
      </td>
      <td className={td}>
        <Progress r={r} />
      </td>
      <td className={td}>
        {r.counts.needs_review ? <Pill tone="warn">{r.counts.needs_review} to review</Pill> : '–'}
      </td>
      <td className={td}>
        {r.due_on ? (
          <span className={r.overdue ? 'text-danger font-medium' : ''}>
            {fmtDate(r.due_on)}
            {r.overdue ? ' · overdue' : ''}
          </span>
        ) : (
          '–'
        )}
      </td>
      <td className={`${td} text-ink-2`}>
        {r.last_opened_at ? fmtRelative(r.last_opened_at) : 'Not opened'}
      </td>
    </tr>
  )
}

/** The vendor page's "Work requests" + "Activity" sections. */
export async function RequestsPanel({ slug }: { slug: string }): Promise<ReactNode> {
  const path = `/backlinks/vendors/${encodeURIComponent(slug)}`
  const [data, activity] = await Promise.all([
    api<VendorRequestList>(`${path}/requests/`),
    api<VendorActivityPage>(`${path}/activity/`, { query: { page_size: 15 } }),
  ])
  const base = `/backlinks/${encodeURIComponent(slug)}`
  return (
    <>
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-ink text-[17px] font-semibold">Work requests</h2>
            <p className="text-ink-2 text-[13px]">
              Ask {data.vendor.name} for the live links of their orders. They fill them in on a
              private page, we check each link, and you approve.
            </p>
          </div>
          {data.open_orders.length ? (
            <Link href={`${base}/requests/new`} className="btn btn-solid btn-sm">
              Request work links ({data.open_orders.length})
            </Link>
          ) : (
            <span className="text-ink-3 text-[13px]">No open orders to request</span>
          )}
        </div>
        <ContactForm slug={slug} email={data.contact_email} />
        {data.requests.length ? (
          <TableCard minWidth="min-w-[760px]">
            <thead>
              <tr>
                <th className={th}>Request</th>
                <th className={th}>State</th>
                <th className={th}>Progress</th>
                <th className={th}>Review</th>
                <th className={th}>Due</th>
                <th className={th}>Vendor last opened</th>
              </tr>
            </thead>
            <tbody>
              {data.requests.map(r => (
                <RequestRow key={r.id} r={r} base={base} />
              ))}
            </tbody>
          </TableCard>
        ) : (
          <Empty>No work requests sent to {data.vendor.name} yet.</Empty>
        )}
      </section>
      <Card>
        <CardHead title="Vendor activity" action={`${activity.count} events · newest first`} />
        <ActivityList rows={activity.results} />
      </Card>
    </>
  )
}
