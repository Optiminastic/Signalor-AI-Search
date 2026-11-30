'use client'

import { SideSheet } from '@/features/catalyst/components/SideSheet'
import { forecastFormula, type FormulaRow } from '@/features/catalyst/plan/plan-details'
import type { LagSummary } from '@/features/catalyst/plan/plan-forecast'
import { OWNER_LABEL, PILLAR_LABEL, type Deliverable } from '@/features/catalyst/plan/plan-types'

const SECTION = 'text-[11px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase'
const TAG =
  'rounded border border-[var(--cat-card-border)] bg-[var(--cat-hover)] px-1.5 py-px text-[11px] text-[var(--cat-ink-2)]'

interface DeliverableDrawerProps {
  deliverable: Deliverable
  summary: LagSummary
  onClose: () => void
}

function SheetHeader(): JSX.Element {
  return (
    <div className="min-w-0">
      <p className="text-[15px] font-semibold text-[var(--cat-ink)]">
        Deliverable Forecast Details
      </p>
      <p className="text-[12px] text-[var(--cat-ink-3)]">3-Timestamp math & SOW responsibility</p>
    </div>
  )
}

function Formula({ rows }: { rows: FormulaRow[] }): JSX.Element {
  return (
    <section className="flex flex-col gap-2">
      <h4 className={SECTION}>Forecast formula</h4>
      <dl className="divide-y divide-[var(--cat-card-border)] rounded-xl border border-[var(--cat-card-border)]">
        {rows.map(row => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 px-3 py-2.5 text-[13px]"
          >
            <dt className="text-[var(--cat-ink-2)]">
              {row.label}
              {row.symbol && (
                <span className="ml-1.5 text-[11px] text-[var(--cat-ink-3)]">({row.symbol})</span>
              )}
            </dt>
            <dd className="font-semibold text-[var(--cat-ink)] tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Responsibility({ who, text }: { who: string; text: string }): JSX.Element {
  return (
    <div className="rounded-xl border border-[var(--cat-card-border)] p-3">
      <p className="text-[12px] font-semibold text-[var(--cat-ink)]">{who}</p>
      <p className="mt-1 text-[12.5px] leading-snug text-[var(--cat-ink-2)]">
        {text || <span className="text-[var(--cat-ink-3)]">Not set yet</span>}
      </p>
    </div>
  )
}

/** A deliverable's forecast formula and who is responsible for what. */
export function DeliverableDrawer({
  deliverable: d,
  summary,
  onClose,
}: DeliverableDrawerProps): JSX.Element {
  return (
    <SideSheet label={`Details for ${d.title}`} header={<SheetHeader />} onClose={onClose}>
      <div className="flex w-full max-w-[760px] flex-col gap-6 p-5">
        <div>
          <p className="flex flex-wrap gap-1.5">
            <span className={TAG}>{PILLAR_LABEL[d.pillar]}</span>
            <span className={TAG}>{OWNER_LABEL.agency[d.owner]}</span>
          </p>
          <h3 className="mt-2 text-[17px] font-semibold text-[var(--cat-ink)]">{d.title}</h3>
        </div>
        <Formula rows={forecastFormula(d, summary)} />
        <section className="flex flex-col gap-2">
          <h4 className={SECTION}>SOW responsibility split</h4>
          <Responsibility who="Agency Responsibility" text={d.agencyResponsibility} />
          <Responsibility who="Client Responsibility" text={d.clientResponsibility} />
        </section>
      </div>
    </SideSheet>
  )
}
