'use client'

import { useCallback, useState } from 'react'

import {
  auditRows,
  auditTotal,
  dayOf,
  type AuditRow,
} from '@/features/catalyst/competitor-analysis'
import { AuditSheet } from '@/features/catalyst/components/competitors/detail/AuditSheet'
import { AuditStatus } from '@/features/catalyst/components/competitors/detail/AuditStatus'
import { BotAccessCards } from '@/features/catalyst/components/competitors/detail/BotAccessCards'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { PartialAudit } from '@/features/catalyst/components/competitors/detail/PartialAudit'
import { PillarTile } from '@/features/catalyst/components/competitors/detail/PillarTile'
import { VersusValue } from '@/features/catalyst/components/competitors/detail/VersusValue'
import { WhatToDoCard } from '@/features/catalyst/components/competitors/detail/WhatToDoCard'
import { DataState } from '@/features/catalyst/components/DataState'
import { SiteAuditSkeleton } from '@/features/catalyst/components/skeletons/SiteAuditSkeleton'
import { useCompetitorAudit } from '@/hooks/useCompetitorAudit'
import type { CompetitorAudit, CompetitorCompare } from '@/lib/api/competitor-analysis'

interface SiteAuditTabProps {
  slug: string
  rival: CompetitorCompare['rival']
}

function readLine({ you, rival }: CompetitorAudit, name: string): string {
  const parts = [
    you && `your site on ${dayOf(you.measured_at)}`,
    rival && `${name}'s on ${dayOf(rival.measured_at)}`,
  ].filter(Boolean)
  return `Up to 10 main pages read per site: ${parts.join(', ')}`
}

/** Why your own side has gaps. */
function yourGap({ you }: CompetitorAudit): string {
  if (!you) return 'Your own website is checked with your next analysis.'
  if (you.unread === '') return ''
  const why = you.unread === 'blocked' ? 'blocked our visit' : 'didn’t open for us'
  return `Your website ${why}, so only what can be seen from outside has a score.`
}

function Results({ data, name }: { data: CompetitorAudit; name: string }): JSX.Element {
  const [open, setOpen] = useState<AuditRow | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const rows = auditRows(data.you, data.rival)
  const gap = yourGap(data)
  if (rows.length === 0) return <></>
  return (
    <>
      <DetailCard
        title="GEO score, side by side"
        note={readLine(data, name)}
        aside={
          <VersusValue you={auditTotal(data.you)} rival={auditTotal(data.rival)} name={name} />
        }
      >
        <div className="@container">
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 @md:grid-cols-2 @4xl:grid-cols-5">
            {rows.map(row => (
              <PillarTile key={row.key} row={row} name={name} onOpen={() => setOpen(row)} />
            ))}
          </ul>
        </div>
        {gap && <p className="mt-3 text-[12.5px] text-[var(--cat-ink-2)]">{gap}</p>}
      </DetailCard>
      {data.you && data.rival && <WhatToDoCard rows={rows} name={name} />}
      <BotAccessCards data={data} name={name} />
      {open && <AuditSheet row={open} data={data} name={name} onClose={close} />}
    </>
  )
}

/** Both websites measured the same way: ten GEO pillars and which AI bots get in. */
export function SiteAuditTab({ slug, rival }: SiteAuditTabProps): JSX.Element {
  const audit = useCompetitorAudit(slug, rival.id)
  return (
    <DataState
      isLoading={audit.isLoading}
      skeleton={<SiteAuditSkeleton />}
      isError={audit.isError}
      isEmpty={!audit.data}
    >
      {audit.data && (
        <>
          <AuditStatus audit={audit} data={audit.data} name={rival.name} />
          {audit.data.rival?.unread ? (
            <PartialAudit data={audit.data} rival={audit.data.rival} name={rival.name} />
          ) : (
            <Results data={audit.data} name={rival.name} />
          )}
        </>
      )}
    </DataState>
  )
}
