'use client'

import { usePlanCatalogue } from '@/hooks/usePlanCatalogue'
import type { PlanOption } from '@/lib/api/plans'

import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

import { listPriceText, planFacts, priceText } from './plan-ladder'

function PlanRow({ plan }: { plan: PlanOption }): JSX.Element {
  const struck = listPriceText(plan)
  const perMonth = !plan.isFree && !plan.contactSales
  return (
    <li className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 border-t border-[var(--cat-border-soft)] px-5 py-3 first:border-t-0 first:pt-0">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[var(--cat-ink)]">{plan.label}</p>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">{planFacts(plan).join(' · ')}</p>
      </div>
      <p className="text-right text-[13px] font-medium text-[var(--cat-ink)]">
        {struck && <s className="mr-1.5 font-normal text-[var(--cat-ink-3)]">{struck}</s>}
        {priceText(plan)}
        {perMonth && <span className="font-normal text-[var(--cat-ink-3)]"> a month</span>}
      </p>
    </li>
  )
}

/** Settings > Billing: the plans for this kind of account, with prices. Read only. */
export function PlanLadderCard(): JSX.Element {
  const { data, isError } = usePlanCatalogue()
  return (
    <SettingsCard title="Plans and prices" flush>
      <SettingsState what="plans" isError={isError} ready={Boolean(data)}>
        {data && (
          <>
            <ul>
              {data.plans.map(plan => (
                <PlanRow key={plan.key} plan={plan} />
              ))}
            </ul>
            <p className="border-t border-[var(--cat-border-soft)] px-5 py-3 text-[12.5px] text-[var(--cat-ink-3)]">
              {data.requiresWorkEmail && 'Brand and agency plans need a work email address. '}
              You cannot switch plans from this page yet.
            </p>
          </>
        )}
      </SettingsState>
    </SettingsCard>
  )
}
