import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import {
  Card,
  CardHead,
  PageHeader,
  Pill,
  TableCard,
  td,
  th,
  tr,
} from '@/features/admin/components/ui'
import { ActivityList } from '@/features/admin/components/vendor-requests/ActivityList'
import {
  CHECK,
  REQUEST_STATE,
  REVIEW,
  VENDOR_STATUS,
} from '@/features/admin/components/vendor-requests/labels'
import { RequestActions } from '@/features/admin/components/vendor-requests/RequestActions'
import { ReviewControls } from '@/features/admin/components/vendor-requests/ReviewControls'
import { api, ApiError } from '@/features/admin/lib/api'
import { fmtDate, fmtDateTime, fmtRelative } from '@/features/admin/lib/format'
import type {
  VendorActivityPage,
  VendorRequestDetail,
  VendorRequestList,
  VendorWorkItemRow,
} from '@/features/admin/lib/types'

type Props = { params: Promise<{ vendor: string; id: string }> }

export const metadata = { title: 'Work request' }

async function load(
  slug: string,
  id: number,
): Promise<[VendorRequestDetail, VendorActivityPage, VendorRequestList]> {
  const path = `/backlinks/vendors/${encodeURIComponent(slug)}`
  try {
    return await Promise.all([
      api<VendorRequestDetail>(`${path}/requests/${id}/`),
      api<VendorActivityPage>(`${path}/activity/`, { query: { request: id, page_size: 100 } }),
      api<VendorRequestList>(`${path}/requests/`),
    ])
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    throw err
  }
}

function VendorCell({ i }: { i: VendorWorkItemRow }): ReactNode {
  const s = VENDOR_STATUS[i.vendor_status]
  return (
    <div className="space-y-1">
      <Pill tone={s.tone}>{s.label}</Pill>
      {i.live_url ? (
        <a
          href={i.live_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-primary-ink block max-w-[280px] truncate hover:underline"
        >
          {i.live_url}
        </a>
      ) : null}
      {i.published_on ? (
        <div className="text-ink-3 text-[12px]">Published {fmtDate(i.published_on)}</div>
      ) : null}
      {i.vendor_note ? (
        <div className="text-ink-2 text-[12px]">&ldquo;{i.vendor_note}&rdquo;</div>
      ) : null}
      {i.vendor_updated_at ? (
        <div className="text-ink-3 text-[12px]">Updated {fmtRelative(i.vendor_updated_at)}</div>
      ) : null}
    </div>
  )
}

function ItemRow({
  i,
  slug,
  requestId,
  open,
}: {
  i: VendorWorkItemRow
  slug: string
  requestId: number
  open: boolean
}): ReactNode {
  const check = CHECK[i.check_status]
  const review = REVIEW[i.review]
  return (
    <tr className={`${tr} align-top`}>
      <td className={td}>
        <div className="font-medium">
          #{i.order.id} · {i.order.domain}
        </div>
        <div className="text-ink-2 max-w-[240px] truncate text-[12px]">→ {i.order.target_url}</div>
        <div className="text-ink-3 text-[12px]">
          &ldquo;{i.order.anchor_text}&rdquo; · {i.order.link_type}
        </div>
      </td>
      <td className={td}>
        <VendorCell i={i} />
      </td>
      <td className={td}>
        <Pill tone={check.tone}>{check.label}</Pill>
        {i.check_detail ? (
          <div className="text-ink-2 mt-1 max-w-[220px] text-[12px]">{i.check_detail}</div>
        ) : null}
      </td>
      <td className={td}>
        <Pill tone={review.tone}>{review.label}</Pill>
        {i.review_note ? (
          <div className="text-ink-2 mt-1 text-[12px]">&ldquo;{i.review_note}&rdquo;</div>
        ) : null}
        {i.reviewed_by ? <div className="text-ink-3 mt-1 text-[12px]">{i.reviewed_by}</div> : null}
        {open && i.review !== 'approved' ? (
          <div className="mt-2">
            <ReviewControls
              slug={slug}
              requestId={requestId}
              itemId={i.id}
              canApprove={i.vendor_status === 'published' || i.vendor_status === 'cannot_do'}
            />
          </div>
        ) : null}
      </td>
    </tr>
  )
}

export default async function VendorRequestPage({ params }: Props): Promise<ReactNode> {
  const p = await params
  const slug = decodeURIComponent(p.vendor)
  const id = Number(p.id)
  if (!Number.isInteger(id) || id < 1) notFound()
  const [req, activity, list] = await load(slug, id)
  const state = REQUEST_STATE[req.state]
  const open = req.state === 'open'
  const c = req.counts
  return (
    <div className="cat-rise space-y-5">
      <Link
        href={`/backlinks/${encodeURIComponent(slug)}`}
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1.5 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
        {list.vendor.name}
      </Link>
      <PageHeader
        title={`Work request #${req.id}`}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <Pill tone={state.tone}>{state.label}</Pill>
            <span>
              {c.submitted} of {c.total} sent in · {c.verified} verified · {c.approved} approved ·
              created {fmtDateTime(req.created_at)} by {req.created_by}
              {req.due_on ? ` · due ${fmtDate(req.due_on)}` : ''}
              {open ? ` · link works until ${fmtDate(req.expires_at)}` : ''}
            </span>
          </span>
        }
      />
      {req.state === 'open' || req.state === 'expired' ? (
        <RequestActions
          slug={slug}
          id={req.id}
          canEmail={list.email_configured && Boolean(req.contact_email)}
        />
      ) : null}
      {req.message ? (
        <p className="text-ink-2 text-[13px]">
          Message sent: <span className="text-ink">&ldquo;{req.message}&rdquo;</span>
        </p>
      ) : null}
      <TableCard minWidth="min-w-[980px]">
        <thead>
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Vendor says</th>
            <th className={th}>Our link check</th>
            <th className={th}>Review</th>
          </tr>
        </thead>
        <tbody>
          {req.items.map(i => (
            <ItemRow key={i.id} i={i} slug={slug} requestId={req.id} open={open} />
          ))}
        </tbody>
      </TableCard>
      <Card>
        <CardHead title="Activity on this request" action="Newest first" />
        <ActivityList rows={activity.results} />
      </Card>
    </div>
  )
}
