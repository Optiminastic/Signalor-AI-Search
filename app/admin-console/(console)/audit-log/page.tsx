import Link from 'next/link'
import type { ReactNode } from 'react'

import { Pagination } from '@/features/admin/components/Pagination'
import { Empty, PageHeader, Pill, TableCard, td, th, tr } from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { fmtDateTime, userHref } from '@/features/admin/lib/format'
import type { AuditRow, Paged } from '@/features/admin/lib/types'

export const metadata = { title: 'Audit log' }

type Search = Record<string, string | undefined>

function describe(row: AuditRow): string {
  const d = row.detail as {
    limit_key?: string
    before?: { value?: number } | null
    after?: { value?: number; reason?: string }
  }
  if (row.action === 'override_set') {
    const from = d.before?.value ?? 'plan default'
    return `${d.limit_key}: ${from} → ${d.after?.value}. “${d.after?.reason ?? ''}”`
  }
  if (row.action === 'override_removed')
    return `${d.limit_key}: back to plan default (was ${d.before?.value})`
  return ''
}

function tone(action: string): 'neutral' | 'brand' | 'bad' {
  if (action === 'login_failed') return 'bad'
  if (action.startsWith('override')) return 'brand'
  return 'neutral'
}

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const data = await api<Paged<AuditRow>>('/audit-log/', {
    query: { target: params.target, action: params.action, page: params.page },
  })
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Audit log"
        sub="Every staff sign-in, user view and limit change. Append-only: rows cannot be edited or deleted."
      />
      {data.results.length === 0 ? (
        <Empty>Nothing logged yet.</Empty>
      ) : (
        <TableCard minWidth="min-w-[900px]">
          <thead>
            <tr>
              <th className={th}>When</th>
              <th className={th}>Staff</th>
              <th className={th}>Action</th>
              <th className={th}>Target</th>
              <th className={th}>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.results.map((r, i) => (
              <tr key={`${r.created_at}-${i}`} className={tr}>
                <td className={`${td} text-ink-2 whitespace-nowrap`}>
                  {fmtDateTime(r.created_at)}
                </td>
                <td className={`${td} max-w-[220px] truncate`}>{r.actor_email || '–'}</td>
                <td className={td}>
                  <Pill tone={tone(r.action)}>{r.action_label}</Pill>
                </td>
                <td className={`${td} max-w-[240px] truncate`}>
                  {r.target.includes('@') && !r.action.startsWith('login') ? (
                    <Link href={userHref(r.target)} className="hover:underline">
                      {r.target}
                    </Link>
                  ) : (
                    r.target || '–'
                  )}
                </td>
                <td className={`${td} text-ink-2 max-w-[360px] truncate`} title={describe(r)}>
                  {describe(r) || (r.ip_address ?? '')}
                </td>
              </tr>
            ))}
          </tbody>
        </TableCard>
      )}
      <Pagination
        basePath="/audit-log"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />
    </div>
  )
}
