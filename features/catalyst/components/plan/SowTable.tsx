import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import { Draw } from '@/features/catalyst/components/Draw'
import { PLAN_TD, PLAN_TH } from '@/features/catalyst/components/plan/plan-styles'
import type { SowRow } from '@/features/catalyst/plan/plan-sow'

const TH = PLAN_TH
const TD = `${PLAN_TD} align-top whitespace-normal`

const TICKS = 20

function Progress({ row }: { row: SowRow }): JSX.Element {
  const done = row.done >= row.quota
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12.5px] font-semibold text-[var(--cat-ink)] tabular-nums">
        {row.done} / {row.quota}
        <span
          className={`ml-2 text-[11.5px] font-medium ${done ? 'text-[#15803d] dark:text-[#4ade80]' : 'text-[var(--cat-ink-3)]'}`}
        >
          {done ? 'Done' : `${row.percent}%`}
        </span>
      </span>
      <TickBar value={row.percent} ticks={TICKS} showValue={false} />
    </div>
  )
}

function Row({ row }: { row: SowRow }): JSX.Element {
  return (
    <tr className="border-t border-[var(--cat-card-border)]">
      <td className={TD}>
        <p className="font-semibold text-[var(--cat-ink)]">{row.title}</p>
        <p className="mt-0.5 text-[12px] text-[var(--cat-ink-3)]">{row.scope}</p>
      </td>
      <td className={`${TD} text-[var(--cat-ink-2)]`}>{row.quotaLabel}</td>
      <td className={TD}>
        <Progress row={row} />
      </td>
      <td className={`${TD} text-[var(--cat-ink-2)]`}>{row.agencyResponsibility}</td>
      <td className={`${TD} text-[var(--cat-ink-2)]`}>{row.clientResponsibility}</td>
      <td className={`${TD} text-right font-semibold text-[var(--cat-ink)] tabular-nums`}>
        {row.estGeoLift}
      </td>
    </tr>
  )
}

/** Each pillar's contract quota, this period's progress, who does what, and the expected lift. */
export function SowTable({ rows }: { rows: SowRow[] }): JSX.Element {
  return (
    <Draw name="sow" className="overflow-x-auto">
      <table className="w-full min-w-[900px]">
        <thead>
          <tr>
            <th className={`${TH} w-[24%]`}>Pillar & deliverable</th>
            <th className={TH}>Monthly / quarterly quota</th>
            <th className={`${TH} w-[16%]`}>Progress</th>
            <th className={TH}>Agency responsibility</th>
            <th className={TH}>Client responsibility</th>
            <th className={`${TH} text-right`}>Est. GEO lift</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <Row key={row.pillar} row={row} />
          ))}
        </tbody>
      </table>
    </Draw>
  )
}
