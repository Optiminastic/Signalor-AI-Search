'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { isOnSale, type PlanAvailability } from '@/features/site/components/pricing/plan-sale'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { plansFor } from '@/features/site/components/pricing/regional-plans'
import { REGION_CURRENCY_WORDS } from '@/features/site/components/pricing/regions'
import { usePlanAvailability } from '@/features/site/lib/hooks/use-plan-availability'
import { usePricingRegion } from '@/features/site/lib/hooks/use-pricing-region'
import { cn } from '@/lib/utils'

import { EngineStrip } from './EngineStrip'
import { AUDIENCES } from './plan-data'
import { PlanCard } from './PlanCard'
import { PlanTable } from './PlanTable'

const FOUR_PLANS = 4

const TAB =
  'data-active:bg-card data-active:text-foreground data-active:ring-border text-muted-foreground hover:text-foreground h-9 flex-1 rounded-md px-5 text-[14px] font-medium transition-colors data-active:shadow-sm data-active:ring-1 sm:flex-none'

interface PlanRowProps {
  plans: readonly PlanConfig[]
  availability: PlanAvailability | null
}

function PlanRow({ plans, availability }: PlanRowProps): JSX.Element {
  return (
    <ul
      className={cn(
        'border-border grid gap-2 border-t p-2 xl:gap-0.5 xl:p-0.5',
        plans.length === FOUR_PLANS ? 'sm:grid-cols-2 xl:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      {plans.map(plan => (
        <PlanCard key={plan.id} plan={plan} onSale={isOnSale(plan, availability)} />
      ))}
    </ul>
  )
}

/** Who is buying, then their plans. */
export function PlanPicker(): JSX.Element {
  const { region } = usePricingRegion()
  const availability = usePlanAvailability()
  return (
    <Tabs defaultValue={AUDIENCES[0].id} className="flex-col gap-0">
      <div className="px-5 pb-10">
        <TabsList
          aria-label="Plans for"
          className="mx-auto flex h-auto! w-full max-w-sm gap-1 rounded-lg bg-[var(--cat-track)] p-1 sm:w-fit"
        >
          {AUDIENCES.map(audience => (
            <TabsTrigger key={audience.id} value={audience.id} className={TAB}>
              {audience.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {AUDIENCES.map(audience => (
        <TabsContent key={audience.id} value={audience.id}>
          <PlanRow plans={plansFor(region, audience.id)} availability={availability} />
          <EngineStrip />
          <PlanTable plans={plansFor(region, audience.id)} />
          <p className="border-border text-muted-foreground border-t px-5 py-4 text-center text-[13.5px]">
            Prices are in {REGION_CURRENCY_WORDS[region]} a month.
          </p>
        </TabsContent>
      ))}
    </Tabs>
  )
}
