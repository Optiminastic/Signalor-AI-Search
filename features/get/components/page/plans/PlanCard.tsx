import { AdLink } from '@/features/site/components/analytics/ad-link'
import {
  planAction,
  planListPriceLabel,
  planPriceLabel,
} from '@/features/site/components/home/plan-price'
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
  /** The plan the row leads with: raised, with the main button. */
  lead: boolean
}

/** The plan's button. A plan that is not on sale yet says so, and cannot be pressed. */
function PlanLink({ plan, lead }: PlanCardProps): JSX.Element {
  const { label, href } = planAction(plan)
  if (!href) {
    return (
      <span className="bg-muted text-muted-foreground flex h-11 w-full items-center justify-center rounded-lg text-[15px] font-medium">
        {label}
      </span>
    )
  }
  const link = (
    <AdLink
      href={href}
      className={cn(lead ? GET_PRIMARY_BUTTON : GET_OUTLINE_BUTTON, 'h-11 w-full text-[15px]')}
    >
      {label}
    </AdLink>
  )
  return lead ? <ButtonBeam className="w-full">{link}</ButtonBeam> : link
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
        {plan.popular && !plan.comingSoon && (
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
export function PlanCard({ plan, lead }: PlanCardProps): JSX.Element {
  return (
    <li
      className={cn(
        'bg-card border-border relative flex flex-col rounded-2xl border p-6',
        lead && 'z-10 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)]',
      )}
    >
      <PlanPrice plan={plan} />
      <p className="text-foreground mt-5 text-[14.5px] font-medium">{billingLine(plan)}</p>
      <p className="text-muted-foreground mt-2 mb-6 text-[14px] leading-relaxed text-pretty lg:min-h-[46px]">
        {plan.description}
      </p>
      <PlanLink plan={plan} lead={lead} />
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
