import { Fragment } from 'react'

import { planPriceLabel } from '@/features/site/components/home/plan-price'
import { Check, Lock } from '@/features/site/components/icons'
import type { Cell, FeatureSection } from '@/features/site/components/pricing/plan-features'
import type { PlanConfig } from '@/features/site/components/pricing/plans'
import { cn } from '@/features/site/lib/utils'

interface PricingComparisonProps {
  plans: PlanConfig[]
  sections: FeatureSection[]
}

const HEAD_CELL = 'border-border border-b px-3 py-4 text-center align-bottom font-normal'
/** The feature names stay in view when a narrow screen scrolls the table sideways. */
const STICKY_FIRST = 'bg-background sticky left-0 z-[1] md:static'
const BODY_CELL = 'border-border border-b px-3 py-3 text-center align-middle text-[13.5px]'

function FeatureCell({ cell }: { cell: Cell }): JSX.Element {
  switch (cell.kind) {
    case 'yes':
      return <Check aria-label="Included" className="text-primary-ink mx-auto size-4" />
    case 'preview':
      return (
        <span className="border-border text-muted-foreground inline-block rounded-full border px-2 py-0.5 text-[12px]">
          Preview
        </span>
      )
    case 'locked':
      return (
        <Lock
          aria-label="Starts on a paid plan"
          className="text-muted-foreground/60 mx-auto size-3.5"
        />
      )
    case 'no':
      return (
        <span aria-label="Not included" className="text-muted-foreground/50">
          -
        </span>
      )
    case 'text':
      return <span className="text-foreground font-medium">{cell.text}</span>
  }
}

/** The line under a plan's name. A free or custom plan's name already says so, so say what it means. */
function priceLine(plan: PlanConfig): string {
  if (plan.price === 0) return 'No card needed'
  if (plan.price === null) return 'Contact sales'
  return planPriceLabel(plan)
}

function PlanHeading({ plan }: { plan: PlanConfig }): JSX.Element {
  const price = priceLine(plan)
  return (
    <th scope="col" className={HEAD_CELL}>
      <span className="text-foreground block text-[15px] font-semibold">{plan.label}</span>
      <span className="text-muted-foreground block text-[13px] tabular-nums">
        {price}
        {plan.period && plan.price ? <span className="text-[12px]">{plan.period}</span> : null}
      </span>
    </th>
  )
}

function SectionRows({
  section,
  plans,
}: {
  section: FeatureSection
  plans: PlanConfig[]
}): JSX.Element {
  return (
    <Fragment>
      <tr>
        <th
          scope="colgroup"
          colSpan={plans.length + 1}
          className="border-border bg-muted/40 text-foreground border-b px-4 py-2.5 text-left text-[13px] font-semibold"
        >
          {section.title}
        </th>
      </tr>
      {section.rows.map(row => (
        <tr key={row.label}>
          <th
            scope="row"
            title={row.hint}
            className={cn(
              STICKY_FIRST,
              'border-border text-foreground border-b px-4 py-3 text-left text-[13.5px] font-normal',
            )}
          >
            {row.label}
          </th>
          {plans.map(plan => (
            <td key={plan.id} className={cn(BODY_CELL)}>
              <FeatureCell cell={row.cells[plan.id]} />
            </td>
          ))}
        </tr>
      ))}
    </Fragment>
  )
}

/** Whether any cell is a preview or a lock, so the key below the table is worth showing. */
function usesPreviewOrLock(sections: FeatureSection[]): boolean {
  return sections.some(section =>
    section.rows.some(row =>
      Object.values(row.cells).some(cell => cell.kind === 'preview' || cell.kind === 'locked'),
    ),
  )
}

/**
 * Every feature, plan by plan. The first column and the plan names stay readable on a phone by
 * letting the table scroll sideways; on a wide screen the plan names stay under the header.
 */
export function PricingComparison({ plans, sections }: PricingComparisonProps): JSX.Element {
  return (
    <div>
      <div className="overflow-x-auto md:overflow-visible">
        <table className="w-full min-w-[640px] border-collapse">
          <caption className="sr-only">What each plan includes</caption>
          <thead className="bg-background/95 md:sticky md:top-14 md:z-10 md:backdrop-blur">
            <tr>
              <th scope="col" className={cn(HEAD_CELL, STICKY_FIRST, 'text-left')}>
                <span className="text-foreground px-1 text-[15px] font-semibold">Features</span>
              </th>
              {plans.map(plan => (
                <PlanHeading key={plan.id} plan={plan} />
              ))}
            </tr>
          </thead>
          <tbody>
            {sections.map(section => (
              <SectionRows key={section.title} section={section} plans={plans} />
            ))}
          </tbody>
        </table>
      </div>
      {usesPreviewOrLock(sections) ? (
        <p className="text-muted-foreground mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[12px]">
          <span>Preview shows part of the results.</span>
          <span className="inline-flex items-center gap-1.5">
            <Lock aria-hidden className="size-3" /> Starts on a paid plan
          </span>
        </p>
      ) : null}
    </div>
  )
}
