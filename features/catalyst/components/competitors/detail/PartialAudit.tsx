'use client'

import { useCallback, useState } from 'react'

import { auditRows, dayOf, type AuditRow } from '@/features/catalyst/competitor-analysis'
import { AuditSheet } from '@/features/catalyst/components/competitors/detail/AuditSheet'
import { DetailCard } from '@/features/catalyst/components/competitors/detail/DetailCard'
import { PillarTile } from '@/features/catalyst/components/competitors/detail/PillarTile'
import type { AuditSide, CompetitorAudit } from '@/lib/api/competitor-analysis'
import { AlertTriangle } from '@/lib/icons'

const WHY = {
  blocked: {
    title: (name: string) => `${name}’s website blocks automated visitors`,
    text: 'So this is a partial audit, based on public information about them. It may still let AI bots in: we only know it refused us.',
  },
  failed: {
    title: (name: string) => `${name}’s website didn’t open for us`,
    text: 'So this is a partial audit, based on public information about them.',
  },
}

function Notice({ rival, name }: { rival: AuditSide; name: string }): JSX.Element {
  const why = WHY[rival.unread === 'blocked' ? 'blocked' : 'failed']
  return (
    <section className="cat-card-edge flex items-start gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5 text-[12.5px]">
      <AlertTriangle size={18} aria-hidden className="mt-px shrink-0 text-[#b7791f]" />
      <div className="min-w-0">
        <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">{why.title(name)}</h2>
        <p className="mt-1 max-w-[75ch] text-[var(--cat-ink-2)]">
          {why.text} Checked on {dayOf(rival.measured_at)}.
        </p>
      </div>
    </section>
  )
}

/** Each area without a score, and the reason. */
function NotAvailable({ rows, name }: { rows: AuditRow[]; name: string }): JSX.Element | null {
  if (rows.length === 0) return null
  return (
    <DetailCard title="Not available" note={`What we couldn’t check for ${name}, and why`}>
      <dl className="text-[12.5px]">
        {rows.map(row => (
          <div
            key={row.key}
            className="grid gap-x-6 gap-y-0.5 border-t border-[var(--cat-border)] py-2.5 @2xl:grid-cols-[240px_minmax(0,1fr)]"
          >
            <dt className="font-medium text-[var(--cat-ink)]">{row.label}</dt>
            <dd className="text-[var(--cat-ink-2)]">{row.reason}</dd>
          </div>
        ))}
      </dl>
    </DetailCard>
  )
}

interface PartialAuditProps {
  data: CompetitorAudit
  rival: AuditSide
  name: string
}

/** The site audit of a competitor whose website we couldn't read: no total, only what is known. */
export function PartialAudit({ data, rival, name }: PartialAuditProps): JSX.Element {
  const [open, setOpen] = useState<AuditRow | null>(null)
  const close = useCallback(() => setOpen(null), [])
  const rows = auditRows(data.you, rival)
  const known = rows.filter(row => row.rival !== null)
  return (
    <>
      <Notice rival={rival} name={name} />
      {known.length > 0 && (
        <DetailCard
          title="What can be seen from outside"
          note="Scores out of 100. There is no overall score, because most areas are missing."
        >
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 @2xl:grid-cols-3">
            {known.map(row => (
              <PillarTile key={row.key} row={row} name={name} onOpen={() => setOpen(row)} />
            ))}
          </ul>
        </DetailCard>
      )}
      <NotAvailable rows={rows.filter(row => row.rival === null)} name={name} />
      {open && <AuditSheet row={open} data={data} name={name} onClose={close} />}
    </>
  )
}
