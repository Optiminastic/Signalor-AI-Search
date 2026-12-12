import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'

import { ExportLink } from '@/features/admin/components/ExportLink'
import { FilterBar, type FilterSelect } from '@/features/admin/components/FilterBar'
import { Pagination } from '@/features/admin/components/Pagination'
import {
  Empty,
  PageHeader,
  Pill,
  TableCard,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { domainOf } from '@/features/catalyst/competitors-data'
import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { IntegrationsCell, RunCell } from '@/features/admin/components/RunCell'
import { fmtDate, fmtUsd, titleCase, userHref } from '@/features/admin/lib/format'
import type { BrandRow, Paged } from '@/features/admin/lib/types'

export const metadata = { title: 'Brands' }

type Search = Record<string, string | undefined>

const FILTERS: FilterSelect[] = [
  {
    name: 'sort',
    label: 'Newest first',
    options: [
      { value: 'spend', label: 'Highest AI spend' },
      { value: 'runs', label: 'Most analyses' },
      { value: 'score', label: 'Highest score' },
      { value: 'name', label: 'Name A–Z' },
    ],
  },
]

function Agent({ b }: { b: BrandRow }): ReactNode {
  if (!b.growth_program) return <span className="text-ink-3">–</span>
  if (b.growth_program.kill_switch) return <Pill tone="bad">Kill switch on</Pill>
  return (
    <Pill tone={b.growth_program.status === 'active' ? 'good' : 'neutral'}>
      {titleCase(b.growth_program.status)}
    </Pill>
  )
}

function Row({ b }: { b: BrandRow }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} max-w-[300px]`}>
        <div className="flex items-center gap-3">
          <BrandFavicon
            domain={b.url.includes('.') ? domainOf(b.url) : ''}
            name={b.name || b.slug}
            color="#8a8578"
            size={28}
          />
          <div className="min-w-0">
            <div className="truncate font-medium">{b.name || b.slug}</div>
            <div className="text-ink-3 truncate text-[12px]">{b.url}</div>
          </div>
        </div>
      </td>
      <td className={`${td} max-w-[240px]`}>
        <Link href={userHref(b.owner_email)} className="block truncate hover:underline">
          {b.owner_email}
        </Link>
      </td>
      <td className={td}>
        <RunCell run={b.latest_run} />
      </td>
      <td className={tdNum}>
        {b.latest_run?.score != null ? Math.round(b.latest_run.score) : '–'}
      </td>
      <td className={tdNum}>{b.runs_30d}</td>
      <td className={tdNum}>{fmtUsd(b.spend_30d)}</td>
      <td className={td}>
        <IntegrationsCell providers={b.integrations} />
      </td>
      <td className={td}>
        <Agent b={b} />
      </td>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDate(b.created_at)}</td>
    </tr>
  )
}

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const data = await api<Paged<BrandRow>>('/brands/', {
    query: { q: params.q, sort: params.sort, page: params.page, page_size: 50 },
  })
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Brands"
        sub={`${data.count.toLocaleString('en-US')} brands across all customers`}
        actions={<ExportLink dataset="brands" params={params} />}
      />
      <Suspense>
        <FilterBar selects={FILTERS} placeholder="Search brand, domain or owner" />
      </Suspense>
      {data.results.length === 0 ? (
        <Empty>No brands match.</Empty>
      ) : (
        <TableCard minWidth="min-w-[1080px]">
          <thead>
            <tr>
              <th className={th}>Brand</th>
              <th className={th}>Owner</th>
              <th className={th}>Latest analysis</th>
              <th className={thNum}>Score</th>
              <th className={thNum}>Runs 30d</th>
              <th className={thNum}>AI spend 30d</th>
              <th className={th}>Integrations</th>
              <th className={th}>Growth agent</th>
              <th className={th}>Created</th>
            </tr>
          </thead>
          <tbody>
            {data.results.map(b => (
              <Row key={b.slug} b={b} />
            ))}
          </tbody>
        </TableCard>
      )}
      <Pagination
        basePath="/brands"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />
    </div>
  )
}
