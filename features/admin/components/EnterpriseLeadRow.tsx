import Link from 'next/link'
import type { ReactNode } from 'react'

import { LeadNote } from '@/features/admin/components/LeadNote'
import { LeadStatusSelect } from '@/features/admin/components/LeadStatusSelect'
import { LeadWebsite } from '@/features/admin/components/LeadWebsite'
import { td, tdNum, tr } from '@/features/admin/components/ui'
import { fmtDateTime, titleCase, userHref } from '@/features/admin/lib/format'
import type { Choice, EnterpriseLeadRow as Lead } from '@/features/admin/lib/types'

function needs(lead: Lead): string {
  const parts = [
    lead.team_size && `Team ${lead.team_size}`,
    lead.support_level && titleCase(lead.support_level),
    lead.ai_engines.length > 0 && lead.ai_engines.map(titleCase).join(', '),
  ]
  return parts.filter(Boolean).join(' · ') || '–'
}

/** One Enterprise contact form submission. */
export function EnterpriseLeadRow({
  lead,
  statuses,
}: {
  lead: Lead
  statuses: Choice[]
}): ReactNode {
  const budget = [lead.preferred_currency, lead.current_investment].filter(Boolean).join(' ')
  return (
    <tr className={tr}>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDateTime(lead.created_at)}</td>
      <td className={`${td} max-w-[240px]`}>
        <div className="truncate font-medium">{lead.brand_name}</div>
        <LeadWebsite url={lead.website} />
      </td>
      <td className={`${td} max-w-[220px]`}>
        {lead.email ? (
          <Link href={userHref(lead.email)} className="block truncate hover:underline">
            {lead.email}
          </Link>
        ) : (
          <span className="text-ink-3">–</span>
        )}
      </td>
      <td className={tdNum}>{lead.prompts_required ?? '–'}</td>
      <td className={tdNum}>{lead.brands_count ?? '–'}</td>
      <td className={`${td} text-ink-2 max-w-[260px] text-[12.5px]`}>{needs(lead)}</td>
      <td className={td}>
        <LeadNote label="Current investment" text={budget} />
      </td>
      <td className={td}>
        <LeadStatusSelect kind="enterprise" id={lead.id} status={lead.status} statuses={statuses} />
      </td>
    </tr>
  )
}
