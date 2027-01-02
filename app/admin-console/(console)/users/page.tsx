import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'

import { DeleteUser } from '@/features/admin/components/DeleteUser'
import { BarMeter } from '@/features/admin/components/BarMeter'
import { ExportLink } from '@/features/admin/components/ExportLink'
import { FilterBar, type FilterSelect } from '@/features/admin/components/FilterBar'
import { Pagination } from '@/features/admin/components/Pagination'
import {
  Empty,
  Notice,
  PageHeader,
  Pill,
  TableCard,
  statusTone,
  td,
  tdNum,
  th,
  thNum,
  tr,
} from '@/features/admin/components/ui'
import { api } from '@/features/admin/lib/api'
import { fmtDate, fmtRelative, fmtUsd, titleCase, userHref } from '@/features/admin/lib/format'
import type { Me, UserList, UserRow } from '@/features/admin/lib/types'

export const metadata = { title: 'Users' }

type Search = Record<string, string | undefined>

const FILTERS: FilterSelect[] = [
  {
    name: 'plan',
    label: 'All plans',
    options: [
      { value: 'starter', label: 'Self-Serve Brand' },
      { value: 'agency', label: 'Agency Starter' },
      { value: 'pro', label: 'Managed Growth' },
      { value: 'business', label: 'Max' },
      { value: 'none', label: 'No plan' },
      { value: 'internal', label: 'Internal' },
    ],
  },
  {
    name: 'status',
    label: 'Any billing status',
    options: ['active', 'trialing', 'past_due', 'unpaid', 'canceled', 'none'].map(s => ({
      value: s,
      label: s === 'none' ? 'No subscription' : titleCase(s),
    })),
  },
  {
    name: 'account_type',
    label: 'All account types',
    options: [
      { value: 'individual', label: 'Individual' },
      { value: 'brand', label: 'Brand' },
      { value: 'agency', label: 'Agency' },
    ],
  },
  {
    name: 'flag',
    label: 'No flag',
    options: [
      { value: 'near_limit', label: 'At 80%+ of AI budget' },
      { value: 'overrides', label: 'Has limit overrides' },
      { value: 'past_due', label: 'Payment problem' },
      { value: 'inactive_30d', label: 'Inactive 30 days' },
    ],
  },
  {
    name: 'sort',
    label: 'Newest sign-ups',
    options: [
      { value: 'last_active', label: 'Recently active' },
      { value: 'spend', label: 'Highest AI spend' },
      { value: 'budget', label: 'Highest budget use' },
      { value: 'analyses', label: 'Most analyses' },
      { value: 'brands', label: 'Most brands' },
      { value: 'email', label: 'Email A–Z' },
    ],
  },
]

function UserCell({ u }: { u: UserRow }): ReactNode {
  return (
    <div className="min-w-0">
      <Link
        href={userHref(u.email)}
        className="text-ink block truncate font-medium hover:underline"
      >
        {u.email}
      </Link>
      <div className="text-ink-3 flex items-center gap-1.5 truncate text-[12px]">
        <span className="truncate">
          {u.name ||
            (u.agency_name ? u.agency_name : u.account_type === 'agency' ? 'Agency' : 'Individual')}
        </span>
        {u.overrides.length ? (
          <Pill tone="brand">
            {u.overrides.length} override{u.overrides.length > 1 ? 's' : ''}
          </Pill>
        ) : null}
      </div>
    </div>
  )
}

function BudgetCell({ u }: { u: UserRow }): ReactNode {
  return (
    <div className="flex items-center justify-end gap-2">
      <span className="tabular-nums">{fmtUsd(u.llm_spend_30d)}</span>
      {u.ai_budget_pct === null ? (
        <span className="text-ink-3 w-[126px] text-right text-[12px]">Uncapped</span>
      ) : (
        <span className="flex w-[126px] items-center gap-1.5">
          <BarMeter pct={u.ai_budget_pct} bars={16} label={`AI budget used: ${u.ai_budget_pct}%`} />
          <span
            className={`text-[12px] tabular-nums ${u.near_limit ? 'text-danger font-semibold' : 'text-ink-3'}`}
          >
            {Math.round(u.ai_budget_pct)}%
          </span>
        </span>
      )}
    </div>
  )
}

function Row({ u, canDelete }: { u: UserRow; canDelete: boolean }): ReactNode {
  const status = u.subscription_status
  return (
    <tr className={`${tr} has-data-deleting:opacity-50`}>
      <td className={`${td} max-w-[300px]`}>
        <UserCell u={u} />
      </td>
      <td className={td}>
        <div className="text-[13px]">{u.plan_label}</div>
        {status !== 'none' ? <Pill tone={statusTone(status)}>{titleCase(status)}</Pill> : null}
      </td>
      <td className={`${tdNum} hidden md:table-cell`}>{u.brands}</td>
      <td className={`${tdNum} hidden md:table-cell`}>{u.analyses_30d}</td>
      <td className={tdNum}>
        <BudgetCell u={u} />
      </td>
      <td className={`${td} hidden whitespace-nowrap lg:table-cell`}>{fmtDate(u.signed_up_at)}</td>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtRelative(u.last_active_at)}</td>
      {canDelete ? (
        <td className={`${td} text-right`}>
          <DeleteUser email={u.email} deletion={u.deletion} />
        </td>
      ) : null}
    </tr>
  )
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const mePromise = api<Me>('/auth/me/')
  const dataPromise = api<UserList>('/users/', {
    query: {
      q: params.q,
      plan: params.plan,
      status: params.status,
      account_type: params.account_type,
      flag: params.flag,
      sort: params.sort,
      page: params.page,
      page_size: 50,
    },
  })
  const [me, data] = await Promise.all([mePromise, dataPromise])
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Users"
        sub={`${data.count.toLocaleString('en-US')} accounts match`}
        actions={<ExportLink dataset="users" params={params} />}
      />
      {!data.directory_connected ? (
        <Notice>
          Showing accounts the backend knows about. People who signed up but never used the product
          appear once sign-in data is connected.
        </Notice>
      ) : null}
      <Suspense>
        <FilterBar selects={FILTERS} placeholder="Search email, name or agency" />
      </Suspense>
      {data.results.length === 0 ? (
        <Empty>No users match these filters.</Empty>
      ) : (
        <TableCard minWidth="min-w-[640px] md:min-w-[860px] lg:min-w-[1000px]">
          <thead>
            <tr>
              <th className={th}>User</th>
              <th className={th}>Plan</th>
              <th className={`${thNum} hidden md:table-cell`}>Brands</th>
              <th className={`${thNum} hidden md:table-cell`}>Analyses 30d</th>
              <th className={thNum}>AI spend 30d · budget</th>
              <th className={`${th} hidden lg:table-cell`}>Signed up</th>
              <th className={th}>Last active</th>
              {me.is_admin ? (
                <th className={th}>
                  <span className="sr-only">Delete</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {data.results.map(u => (
              <Row key={u.email} u={u} canDelete={me.is_admin} />
            ))}
          </tbody>
        </TableCard>
      )}
      <Pagination
        basePath="/users"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />
    </div>
  )
}
