import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Card, Empty, PageHeader } from '@/features/admin/components/ui'
import { NewRequestForm } from '@/features/admin/components/vendor-requests/NewRequestForm'
import { api } from '@/features/admin/lib/api'
import type { VendorRequestList } from '@/features/admin/lib/types'

type Props = { params: Promise<{ vendor: string }> }

export const metadata = { title: 'Request work links' }

export default async function NewVendorRequestPage({ params }: Props): Promise<ReactNode> {
  const slug = decodeURIComponent((await params).vendor)
  const data = await api<VendorRequestList>(
    `/backlinks/vendors/${encodeURIComponent(slug)}/requests/`,
  )
  const back = `/backlinks/${encodeURIComponent(slug)}`
  return (
    <div className="cat-rise space-y-5">
      <Link
        href={back}
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1.5 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
        {data.vendor.name}
      </Link>
      <PageHeader
        title="Request work links"
        sub={`Pick the orders ${data.vendor.name} should add live links for. They get a private page with one row per order; nothing about prices or customers is shown to them.`}
      />
      <Card>
        {data.open_orders.length ? (
          <NewRequestForm slug={slug} data={data} />
        ) : (
          <Empty>
            No open orders with this vendor, or they&apos;re all in an open request already.
          </Empty>
        )}
      </Card>
    </div>
  )
}
