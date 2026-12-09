import Link from 'next/link'
import type { ReactNode } from 'react'

import { ExportLink } from '@/features/admin/components/ExportLink'

import {
  Card,
  CardHead,
  Empty,
  PageHeader,
  Pill,
  Stat,
  StatStrip,
  TableCard,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { Pagination } from '@/features/admin/components/Pagination'
import { pickWindow, WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { fmtRelative, userHref } from '@/features/admin/lib/format'
import type { Blocks } from '@/features/admin/lib/types'

export const metadata = { title: 'Blocked actions' }

const WINDOWS = [7, 30, 90]

type Search = { days?: string; limit_key?: string; page?: string }

export default async function BlocksPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const days = pickWindow(params.days, WINDOWS, 30)
  const data = await api<Blocks>('/blocks/', {
    query: { days, limit_key: params.limit_key, page: params.page },
  })
  const active = params.limit_key ?? ''
  const filterHref = (key: string) => `/blocks?days=${days}${key ? `&limit_key=${key}` : ''}`
  const busiest = [...data.by_limit].sort((a, b) => b.count - a.count)[0]
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Blocked actions"
        sub="Every time a customer was stopped by a plan limit or their AI budget. Repeats within 10 minutes count once."
        actions={
          <>
            <WindowTabs
              basePath="/blocks"
              param="days"
              current={days}
              label="Time range"
              options={WINDOWS.map(d => ({ value: d, label: `${d}d` }))}
            />
            <ExportLink dataset="blocks" params={{ days, limit_key: params.limit_key }} />
          </>
        }
      />
      <StatStrip>
        <Stat
          label="Blocks"
          value={data.total}
          sub={active ? 'For the selected limit' : `Last ${days} days`}
        />
        <Stat
          label="Customers blocked"
          value={data.top_accounts.length >= 25 ? '25+' : data.top_accounts.length}
          sub="At least once in this range"
        />
        <Stat
          label="Most-hit limit"
          value={busiest && busiest.count ? busiest.label : '–'}
          sub={busiest && busiest.count ? `${busiest.count} blocks` : 'No blocks'}
        />
        <Stat
          label="AI budget blocks"
          value={data.by_limit.find(l => l.key === 'ai_budget')?.count ?? 0}
          sub="Analyses or fixes refused for spend"
        />
      </StatStrip>

      <nav aria-label="Filter by limit" className="seg">
        <Link
          href={filterHref('')}
          aria-current={!active ? 'page' : undefined}
          className="seg-item"
        >
          All limits
        </Link>
        {data.by_limit.map(l => (
          <Link
            key={l.key}
            href={filterHref(l.key)}
            aria-current={active === l.key ? 'page' : undefined}
            className="seg-item"
          >
            {l.label} · {l.count}
          </Link>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Blocked most often" action="Worth a conversation" />
          </div>
          {data.top_accounts.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>Nobody was blocked in this range.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[380px]" flush>
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={thNum}>Blocks</th>
                  <th className={th}>Last</th>
                </tr>
              </thead>
              <tbody>
                {data.top_accounts.map(a => (
                  <tr key={a.email} className={tr}>
                    <td className={`${td} max-w-[260px]`}>
                      <Link
                        href={userHref(a.email)}
                        className="block truncate font-medium hover:underline"
                      >
                        {a.email}
                      </Link>
                      <div className="text-ink-3 truncate text-[12px]">{a.limits.join(', ')}</div>
                    </td>
                    <td className={tdNum}>{a.count}</td>
                    <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(a.last)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
        <Card className="!p-0">
          <div className="px-3 pt-3">
            <CardHead title="Every block" action="Newest first" />
          </div>
          {data.results.length === 0 ? (
            <div className="px-3 pb-3">
              <Empty>No blocks match.</Empty>
            </div>
          ) : (
            <TableCard minWidth="min-w-[560px]" flush>
              <thead>
                <tr>
                  <th className={th}>When</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Limit</th>
                  <th className={th}>What they saw</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((b, i) => (
                  <tr key={`${b.email}-${b.created_at}-${i}`} className={tr}>
                    <td className={`${td} text-ink-2 whitespace-nowrap`}>
                      {fmtRelative(b.created_at)}
                    </td>
                    <td className={`${td} max-w-[200px]`}>
                      <Link href={userHref(b.email)} className="block truncate hover:underline">
                        {b.email}
                      </Link>
                    </td>
                    <td className={td}>
                      <Pill>{b.label}</Pill>
                    </td>
                    <td className={`${td} text-ink-2 max-w-[320px] text-[12px]`}>
                      <span className="line-clamp-2">{b.message}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Card>
      </div>
      <Pagination
        basePath="/blocks"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.total}
      />
    </div>
  )
}
