import { Suspense, type ReactNode } from 'react'

import { BacklinkRequestRow } from '@/features/admin/components/BacklinkRequestRow'
import { FilterBar } from '@/features/admin/components/FilterBar'
import { Pagination } from '@/features/admin/components/Pagination'
import { Empty, PageHeader, TableCard, th, thNum } from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import type { BacklinkRequestsPage as Page } from '@/features/admin/lib/types'

export const metadata = { title: 'Backlink requests' }

function RequestsTable({ data }: { data: Page }): ReactNode {
  return (
    <TableCard minWidth="min-w-[1020px]">
      <thead>
        <tr>
          <th className={th}>Requested</th>
          <th className={th}>Site</th>
          <th className={th}>Brand</th>
          <th className={th}>Asked by</th>
          <th className={thNum}>Prompts</th>
          <th className={th}>Marketplace</th>
          <th className={th}>Status</th>
        </tr>
      </thead>
      <tbody>
        {data.results.map(item => (
          <BacklinkRequestRow key={item.id} item={item} statuses={data.statuses} />
        ))}
      </tbody>
    </TableCard>
  )
}

export default async function BacklinkRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>
}): Promise<ReactNode> {
  const params = await searchParams
  const data = await api<Page>('/backlink-requests/', { query: { ...params, page_size: 50 } })
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Backlink requests"
        sub={`Sites customers asked for that we don\u2019t sell yet · ${data.new.toLocaleString('en-US')} new`}
      />
      <p className="text-ink-2 max-w-[72ch] text-[13px]">
        When you can get a site, add it to a vendor under Backlinks. The customer then sees its
        price and can order it. If you can’t get it, set the status to Not possible.
      </p>
      <Suspense>
        <FilterBar
          selects={[{ name: 'status', label: 'All statuses', options: data.statuses }]}
          placeholder="Search site, brand or email"
        />
      </Suspense>
      {data.results.length === 0 ? (
        <Empty>No requests match.</Empty>
      ) : (
        <RequestsTable data={data} />
      )}
      <Pagination
        basePath="/backlink-requests"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />
    </div>
  )
}
