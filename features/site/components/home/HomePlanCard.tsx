import Image from 'next/image'
import Link from 'next/link'

import { PlanBuyButton } from '@/features/site/components/home/PlanBuyButton'
import {
  planAction,
  planListPriceLabel,
  planPriceLabel,
} from '@/features/site/components/home/plan-price'
import { HOME_OUTLINE_BUTTON } from '@/features/site/components/home/home-styles'
import { Check } from '@/features/site/components/icons'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { cn } from '@/lib/utils'

/** How many of a plan's features the home card lists; the pricing page shows them all. */
const FEATURES_SHOWN = 4

/**
 * Cards that sit on a photo (white text, white button): the "Most popular" plan and the
 * custom-priced Enterprise plan. Photos supplied by the signalor.ai team; a 45% scrim keeps
 * small white text above 4.5:1 on both.
 */
const POPULAR_PHOTO = '/home/agency-roses.jpg'
const CUSTOM_PHOTO = '/home/enterprise-doves.jpg'

function photoFor(plan: PlanConfig): string | null {
  if (plan.popular) return POPULAR_PHOTO
  if (plan.price === null) return CUSTOM_PHOTO
  return null
}

const WHITE_BUTTON =
  'inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white px-4 text-[14px] font-semibold text-neutral-900 transition-[translate,background-color] hover:bg-white/90 motion-safe:hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

/** Colours for the two card looks: plain, or white text on the photo. */
const TONE = {
  plain: {
    card: 'bg-card ring-border',
    title: 'text-foreground',
    muted: 'text-muted-foreground',
    line: 'border-border',
    check: 'text-primary-ink',
    text: 'text-foreground',
  },
  featured: {
    card: 'bg-neutral-900 ring-white/10',
    title: 'text-white',
    muted: 'text-white/80',
    line: 'border-white/25',
    check: 'text-white',
    text: 'text-white',
  },
} as const

type Tone = (typeof TONE)[keyof typeof TONE]

interface PlanButtonProps {
  plan: PlanConfig
  onPhoto: boolean
  onSale: boolean
}

function PlanButton({ plan, onPhoto, onSale }: PlanButtonProps): JSX.Element {
  const action = planAction(plan, onSale)
  if (action.checkout) {
    return (
      <PlanBuyButton
        plan={plan}
        label={action.label}
        className={onPhoto ? WHITE_BUTTON : HOME_OUTLINE_BUTTON}
      />
    )
  }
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
    <Link href={action.href} className={cn(onPhoto ? WHITE_BUTTON : HOME_OUTLINE_BUTTON, 'w-full')}>
      {action.label}
    </Link>
  )
}

function PlanPrice({ plan, tone }: { plan: PlanConfig; tone: Tone }): JSX.Element {
  const struck = planListPriceLabel(plan)
  const qualifier = `${plan.priceNote ? `${plan.priceNote} ` : ''}${plan.period}`.trim()
  return (
    <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5">
      <span className={cn('text-4xl font-semibold tracking-tight tabular-nums', tone.title)}>
        {planPriceLabel(plan)}
      </span>
      {struck && <s className={cn('text-[15px] tabular-nums', tone.muted)}>{struck}</s>}
      {qualifier && <span className={cn('text-[13px]', tone.muted)}>{qualifier}</span>}
    </p>
  )
}

/** One plan: name, price, who it's for, the first few features and its button. The featured plan sits on a photo. */
interface HomePlanCardProps {
  plan: PlanConfig
  /** List every feature, as the pricing page does, instead of the first few. */
  showAllFeatures?: boolean
  /** The plan can be bought now, in the currency its price is shown in. */
  onSale?: boolean
}

export function HomePlanCard({
  plan,
  showAllFeatures = false,
  onSale = false,
}: HomePlanCardProps): JSX.Element {
  const photo = photoFor(plan)
  const tone = photo ? TONE.featured : TONE.plain
  return (
    <li
      className={cn(
        'relative isolate flex flex-col overflow-hidden rounded-2xl p-6 shadow-sm ring-1 shadow-black/5',
        tone.card,
      )}
    >
      {photo && (
        <>
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 380px, 100vw"
            className="-z-10 object-cover"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-black/45" />
        </>
      )}
      <div className="flex items-center justify-between gap-3">
        <h3 className={cn('text-[15px] font-semibold', tone.title)}>{plan.label}</h3>
        {plan.popular && (
          <span className="bg-primary-strong rounded-full px-2 py-0.5 text-[11px] font-semibold text-white">
            Most popular
          </span>
        )}
      </div>
      <p className={cn('mt-1.5 min-h-10 text-[13.5px] leading-relaxed', tone.muted)}>
        {plan.description}
      </p>
      <PlanPrice plan={plan} tone={tone} />
      <ul className={cn('mt-6 flex flex-1 flex-col gap-2.5 border-t pt-5', tone.line)}>
        {(showAllFeatures ? plan.features : plan.features.slice(0, FEATURES_SHOWN)).map(feature => (
          <li key={feature} className={cn('flex items-start gap-2 text-[13.5px]', tone.text)}>
            <Check className={cn('mt-0.5 size-4 shrink-0', tone.check)} />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <PlanButton plan={plan} onPhoto={photo !== null} onSale={onSale} />
      </div>
    </li>
  )
}
