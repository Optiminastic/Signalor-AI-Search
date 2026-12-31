'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { LeadWebsite } from '@/features/admin/components/LeadWebsite'
import { StatusSelect } from '@/features/admin/components/StatusSelect'
import { Pill, td, tdNum, tr } from '@/features/admin/components/ui'
import { setBacklinkRequestStatusAction } from '@/features/admin/lib/actions'
import { fmtDateTime, userHref } from '@/features/admin/lib/format'
import type { BacklinkRequestRow as Item, Choice } from '@/features/admin/lib/types'

/** One site a customer asked us to get them a backlink on. */
export function BacklinkRequestRow({
  item,
  statuses,
}: {
  item: Item
  statuses: Choice[]
}): ReactNode {
  return (
    <tr className={tr}>
      <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDateTime(item.created_at)}</td>
      <td className={`${td} max-w-[240px]`}>
        <LeadWebsite url={item.domain} />
      </td>
      <td className={`${td} max-w-[220px]`}>
        <div className="truncate font-medium">{item.brand}</div>
        <LeadWebsite url={item.brand_url} />
      </td>
      <td className={`${td} max-w-[220px]`}>
        <Link href={userHref(item.requested_by)} className="block truncate hover:underline">
          {item.requested_by}
        </Link>
      </td>
      <td className={tdNum}>{item.prompts}</td>
      <td className={td}>
        <Pill tone={item.listed ? 'good' : 'neutral'}>{item.listed ? 'For sale' : 'Not yet'}</Pill>
      </td>
      <td className={td}>
        <StatusSelect
          label={`Status of the request for ${item.domain}`}
          status={item.status}
          statuses={statuses}
          onSave={next => setBacklinkRequestStatusAction(item.id, next)}
        />
      </td>
    </tr>
  )
}
