import { Suspense, type ReactNode } from 'react'

import { EnterpriseLeadRow } from '@/features/admin/components/EnterpriseLeadRow'
import { ExportLink } from '@/features/admin/components/ExportLink'
import { FilterBar } from '@/features/admin/components/FilterBar'
import { GrowthLeadRow } from '@/features/admin/components/GrowthLeadRow'
import { Pagination } from '@/features/admin/components/Pagination'
import { Empty, PageHeader, TableCard, th, thNum } from '@/features/admin/components/ui'
import { WindowTabs } from '@/features/admin/components/WindowTabs'
import { api } from '@/features/admin/lib/api'
import { LEAD_KINDS, leadFilters, parseKind } from '@/features/admin/lib/leads'
import type {
  EnterpriseLeadRow as EnterpriseLead,
  GrowthLeadRow as GrowthLead,
  LeadKind,
  LeadsPage as Page,
} from '@/features/admin/lib/types'

export const metadata = { title: 'Leads' }

type Search = Record<string, string | undefined>

type AnyPage =
  | (Page<GrowthLead> & { kind: 'growth' })
  | (Page<EnterpriseLead> & { kind: 'enterprise' })

const HEADS: Record<LeadKind, Array<{ label: string; num?: boolean }>> = {
  growth: [
    { label: 'Submitted' },
    { label: 'Contact' },
    { label: 'Company' },
    { label: 'Service' },
    { label: 'Goals' },
    { label: 'Status' },
  ],
  enterprise: [
    { label: 'Submitted' },
    { label: 'Brand' },
    { label: 'Email' },
    { label: 'Prompts', num: true },
    { label: 'Brands', num: true },
    { label: 'Needs' },
    { label: 'Current investment' },
    { label: 'Status' },
  ],
}

function Rows({ data }: { data: AnyPage }): ReactNode {
  if (data.kind === 'growth') {
    return data.results.map(lead => (
      <GrowthLeadRow key={lead.id} lead={lead} statuses={data.statuses} />
    ))
  }
  return data.results.map(lead => (
    <EnterpriseLeadRow key={lead.id} lead={lead} statuses={data.statuses} />
  ))
}

function LeadsTable({ data }: { data: AnyPage }): ReactNode {
  return (
    <TableCard minWidth="min-w-[1080px]">
      <thead>
        <tr>
          {HEADS[data.kind].map(h => (
            <th key={h.label} className={h.num ? thNum : th}>
              {h.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <Rows data={data} />
      </tbody>
    </TableCard>
  )
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<Search>
}): Promise<ReactNode> {
  const params = await searchParams
  const kind = parseKind(params.kind)
  const data = await api<AnyPage>('/leads/', {
    query: { ...params, kind, page_size: 50 },
  })
  const waiting = data.new.growth + data.new.enterprise
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Leads"
        sub={`Lead-gen form submissions · ${waiting.toLocaleString('en-US')} new`}
        actions={<ExportLink dataset={`${kind}-leads`} params={{ ...params, kind: undefined }} />}
      />
      <WindowTabs
        basePath="/leads"
        param="kind"
        options={LEAD_KINDS.map(k => ({
          value: k.value,
          label: `${k.label} (${data.new[k.value]} new)`,
        }))}
        current={kind}
        label="Lead form"
      />
      <Suspense>
        <FilterBar selects={leadFilters(data)} placeholder="Search name, email, company or site" />
      </Suspense>
      {data.results.length === 0 ? <Empty>No leads match.</Empty> : <LeadsTable data={data} />}
      <Pagination
        basePath="/leads"
        params={params}
        page={data.page}
        pageSize={data.page_size}
        count={data.count}
      />
    </div>
  )
}
