import Link from 'next/link'
import type { ReactNode } from 'react'

import { LeadNote } from '@/features/admin/components/LeadNote'
import { LeadStatusSelect } from '@/features/admin/components/LeadStatusSelect'
import { LeadWebsite } from '@/features/admin/components/LeadWebsite'
import { td, tr } from '@/features/admin/components/ui'
import { fmtDateTime, userHref } from '@/features/admin/lib/format'
import { serviceLabel } from '@/features/admin/lib/leads'
import type { Choice, GrowthLeadRow as Lead } from '@/features/admin/lib/types'

/** One Growth lead form submission. */
export function GrowthLeadRow({ lead, statuses }: { lead: Lead; statuses: Choice[] }): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDateTime(lead.created_at)}</td>
      <td className={`${td} max-w-[240px]`}>
        <div className="truncate font-medium">{lead.full_name}</div>
        <Link
          href={userHref(lead.email)}
          className="text-ink-3 block truncate text-[12px] hover:underline"
        >
          {lead.email}
        </Link>
      </td>
      <td className={`${td} max-w-[240px]`}>
        <div className="truncate font-medium">{lead.company_name}</div>
        <LeadWebsite url={lead.website} />
      </td>
      <td className={`${td} whitespace-nowrap`}>{serviceLabel(lead.service)}</td>
      <td className={td}>
        <LeadNote label="Goals" text={lead.goals} />
      </td>
      <td className={td}>
        <LeadStatusSelect kind="growth" id={lead.id} status={lead.status} statuses={statuses} />
      </td>
    </tr>
  )
}
