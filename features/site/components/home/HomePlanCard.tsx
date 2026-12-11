import Link from 'next/link'

import { planAction, planPriceLabel } from '@/features/site/components/home/plan-price'
import {
  HOME_OUTLINE_BUTTON,
  HOME_PRIMARY_BUTTON,
} from '@/features/site/components/home/home-styles'
import { Check } from '@/features/site/components/icons'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { cn } from '@/lib/utils'

/** How many of a plan's features the home card lists; the pricing page shows them all. */
const FEATURES_SHOWN = 4

function PlanButton({ plan }: { plan: PlanConfig }): JSX.Element {
  const action = planAction(plan)
  const style = plan.popular ? HOME_PRIMARY_BUTTON : HOME_OUTLINE_BUTTON
  if (!action.href) {
    return (
      <span
        aria-disabled
        className={cn(HOME_OUTLINE_BUTTON, 'w-full cursor-not-allowed opacity-60')}
      >
        {action.label}
      </span>
    )
  }
  return (
    <Link href={action.href} className={cn(style, 'w-full')}>
      {action.label}
    </Link>
  )
}

/** One plan: name, price, who it's for, the first few features and its button. */
export function HomePlanCard({ plan }: { plan: PlanConfig }): JSX.Element {
  return (
    <li
      className={cn(
        'bg-card flex flex-col rounded-2xl p-6 shadow-sm ring-1 shadow-black/5',
        plan.popular ? 'ring-primary/40' : 'ring-border',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-foreground text-[15px] font-semibold">{plan.label}</h3>
        {plan.popular && (
          <span className="bg-primary-strong rounded-full px-2 py-0.5 text-[11px] font-semibold text-white">
            Most popular
          </span>
        )}
      </div>
      <p className="text-muted-foreground mt-1.5 min-h-10 text-[13.5px] leading-relaxed">
        {plan.description}
      </p>
      <p className="mt-5 flex items-baseline gap-1.5">
        <span className="text-foreground text-4xl font-semibold tracking-tight tabular-nums">
          {planPriceLabel(plan)}
        </span>
        {plan.price !== null && (
          <span className="text-muted-foreground text-[13px]">
            {plan.priceNote ? `${plan.priceNote} ` : ''}
            {plan.period}
          </span>
        )}
      </p>
      <ul className="border-border mt-6 flex flex-1 flex-col gap-2.5 border-t pt-5">
        {plan.features.slice(0, FEATURES_SHOWN).map(feature => (
          <li key={feature} className="text-foreground flex items-start gap-2 text-[13.5px]">
            <Check className="text-primary-ink mt-0.5 size-4 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <PlanButton plan={plan} />
      </div>
    </li>
  )
}
