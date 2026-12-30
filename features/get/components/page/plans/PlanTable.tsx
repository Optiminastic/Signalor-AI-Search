import { planPriceLabel } from '@/features/site/components/home/plan-price'
import type { PlanConfig } from '@/features/site/components/pricing/plans'

import { LIMITS_BY_PLAN, PLAN_LIMITS } from './plan-data'

interface PlanTableProps {
  plans: readonly PlanConfig[]
}

const ROW_NAME = 'bg-background text-foreground sticky left-0 z-10 px-5 text-left sm:px-10'

function PlanHeads({ plans }: PlanTableProps): JSX.Element {
  return (
    <thead>
      <tr>
        <th scope="col" className={`${ROW_NAME} py-4 font-medium`}>
          Compare plans
        </th>
        {plans.map(plan => (
          <th
            key={plan.id}
            scope="col"
            className="border-border border-l px-4 py-4 text-center font-normal"
          >
            <span className="text-muted-foreground block text-[13px]">{plan.label}</span>
            <span className="text-foreground font-medium tabular-nums">
              {planPriceLabel(plan)}
              {Boolean(plan.price) && '/mo'}
            </span>
          </th>
        ))}
      </tr>
    </thead>
  )
}

function Cell({ value }: { value: string | false }): JSX.Element {
  if (value) return <>{value}</>
  return (
    <>
      <span aria-hidden className="bg-foreground/20 mx-auto block h-[1.5px] w-3 rounded-full" />
      <span className="sr-only">Not included</span>
    </>
  )
}

/** The plans side by side. On phones it scrolls sideways and the row names stay put. */
export function PlanTable({ plans }: PlanTableProps): JSX.Element | null {
  const compared = plans.filter(plan => LIMITS_BY_PLAN[plan.id])
  if (compared.length === 0) return null
  return (
    // `relative` keeps the hidden labels in the cells inside this box when it scrolls.
    <div className="border-border relative overflow-x-auto border-t">
      <table className="w-full min-w-[760px] table-fixed text-[14px]">
        <caption className="sr-only">What each plan includes</caption>
        <PlanHeads plans={compared} />
        <tbody>
          {PLAN_LIMITS.map(({ key, label }) => (
            <tr key={key} className="border-border border-t">
              <th scope="row" className={`${ROW_NAME} py-3.5 font-normal`}>
                {label}
              </th>
              {compared.map(plan => (
                <td
                  key={plan.id}
                  className="border-border text-foreground border-l px-4 py-3.5 text-center tabular-nums"
                >
                  <Cell value={LIMITS_BY_PLAN[plan.id]?.[key] ?? false} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
