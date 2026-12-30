import { SettingsHead } from '../SettingsHead'

import { InvoicesTable } from './InvoicesTable'
import { NextPaymentCard } from './NextPaymentCard'
import { PlanIncludesCard } from './PlanIncludesCard'
import { PlanLadderCard } from './PlanLadderCard'

/** Settings > Billing. */
export function BillingView(): JSX.Element {
  return (
    <div className="@container space-y-3.5">
      <SettingsHead title="Billing" description="What you paid and what comes next" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3.5 @2xl:grid-cols-2">
        <NextPaymentCard />
        <PlanIncludesCard />
      </div>
      <PlanLadderCard />
      <InvoicesTable />
    </div>
  )
}
