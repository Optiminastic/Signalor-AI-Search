import { AdLink } from '@/features/site/components/analytics/ad-link'
import {
  planAction,
  planListPriceLabel,
  planPriceLabel,
} from '@/features/site/components/home/plan-price'
import { PlanBuyButton } from '@/features/site/components/home/PlanBuyButton'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { Check } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { GET_OUTLINE_BUTTON, GET_PRIMARY_BUTTON } from '../../../button-styles'
import { ButtonBeam } from '../../ButtonBeam'

import { planSaving } from './plan-data'

function billingLine(plan: PlanConfig): string {
  if (plan.price === null) return 'Billed on your terms'
  return plan.price === 0 ? 'No payment needed' : 'Billed monthly'
}

interface PlanCardProps {
  plan: PlanConfig
  /** The plan can be bought now, in the currency its price is shown in. */
  onSale: boolean
}

/** The plan's button: checkout for a plan on sale, otherwise a link. */
function PlanButton({ plan, onSale }: PlanCardProps): JSX.Element {
  const { label, href, checkout } = planAction(plan, onSale)
  const look = cn(plan.popular ? GET_PRIMARY_BUTTON : GET_OUTLINE_BUTTON, 'h-11 w-full text-[15px]')
  const button =
    checkout || !href ? (
      <PlanBuyButton plan={plan} label={label} className={look} />
    ) : (
      <AdLink href={href} className={look}>
        {label}
      </AdLink>
    )
  return plan.popular ? <ButtonBeam className="w-full">{button}</ButtonBeam> : button
}

/** The old price and the saving. The line keeps its height on plans without one. */
function OldPrice({ plan }: { plan: PlanConfig }): JSX.Element {
  const saving = planSaving(plan)
  const listPrice = planListPriceLabel(plan)
  return (
    <p className="mt-2.5 flex min-h-6 items-center gap-2 text-[14px] tabular-nums">
      {listPrice && saving && (
        <>
          <s className="text-muted-foreground">
            <span className="sr-only">Was </span>
            {listPrice}
          </s>
          <span className="bg-success/10 text-success rounded-md px-1.5 text-[12px] leading-6 font-medium">
            Save {saving}%
          </span>
        </>
      )}
    </p>
  )
}

function PlanPrice({ plan }: { plan: PlanConfig }): JSX.Element {
  return (
    <div className="border-border border-b pb-4">
      <h3 className="text-foreground flex min-h-6 items-center justify-between gap-3 text-[17px] font-medium tracking-tight">
        {plan.label}
        {plan.popular && (
          <span className="bg-primary/10 text-primary-ink rounded-md px-2 text-[12px] leading-6 font-medium tracking-normal">
            Most popular
          </span>
        )}
      </h3>
      <p className="mt-3 flex items-baseline gap-1.5">
        <span className="text-foreground text-[36px] leading-none font-semibold tracking-tight">
          {planPriceLabel(plan)}
        </span>
        {Boolean(plan.price) && (
          <span className="text-muted-foreground text-[15px]">/mo {plan.priceNote}</span>
        )}
      </p>
      <OldPrice plan={plan} />
    </div>
  )
}

/** One plan. Every card runs in the same order, so the eye can compare straight across. */
export function PlanCard({ plan, onSale }: PlanCardProps): JSX.Element {
  return (
    <li
      className={cn(
        'bg-card border-border relative flex flex-col rounded-2xl border p-6',
        plan.popular && 'z-10 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)]',
      )}
    >
      <PlanPrice plan={plan} />
      <p className="text-foreground mt-5 text-[14.5px] font-medium">{billingLine(plan)}</p>
      <p className="text-muted-foreground mt-2 mb-6 text-[14px] leading-relaxed text-pretty lg:min-h-[46px]">
        {plan.description}
      </p>
      <PlanButton plan={plan} onSale={onSale} />
      <p className="text-muted-foreground mt-6 text-[13.5px]">This includes:</p>
      <ul className="mt-3.5 flex flex-col gap-3">
        {plan.features.map(feature => (
          <li key={feature} className="text-foreground flex items-start gap-2.5 text-[14px]">
            <Check size={16} className="text-primary-ink mt-0.5 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
    </li>
  )
}
