'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  TOUR_DISCLAIMER,
  TOUR_STEPS,
  type TourPanel,
} from '@/features/site/components/campaign/tour-content'
import { USE_TOUR_HEADING } from '@/features/site/components/campaign/use-content'
import { CalmBackdrop } from '@/features/site/components/home/CalmBackdrop'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { HomeTickBar } from '@/features/site/components/home/HomeTickBar'
import { cn } from '@/lib/utils'

/** A tab as a frosted pill on the dark panel; the open one turns solid white. */
const TAB_PILL =
  'h-auto flex-none rounded-full bg-white/10 px-4 py-2 text-[13.5px] font-semibold text-white/90 ring-1 ring-white/30 backdrop-blur-sm hover:bg-white/20 hover:text-white data-active:bg-white data-active:text-neutral-900 data-active:ring-white'

const METER_TICKS = 14

function Panel({ panel, wide }: { panel: TourPanel; wide: boolean }): JSX.Element {
  return (
    <div
      className={cn(
        'bg-card ring-border rounded-xl p-5 shadow-sm ring-1 shadow-black/5',
        wide && 'md:col-span-2',
      )}
    >
      <h3 className="text-foreground text-[15px] font-semibold">{panel.title}</h3>
      <ul className="mt-3">
        {panel.rows.map(row => (
          <li
            key={row.label}
            className="border-border flex items-center justify-between gap-4 border-t py-2.5"
          >
            <div className="min-w-0">
              <p className="text-foreground text-[13.5px]">{row.label}</p>
              {row.detail && <p className="text-muted-foreground text-[12.5px]">{row.detail}</p>}
            </div>
            <span className="flex shrink-0 items-center gap-3">
              {panel.scored && (
                <HomeTickBar value={parseFloat(row.value)} label={row.label} ticks={METER_TICKS} />
              )}
              <span className="text-foreground min-w-8 text-right text-[13.5px] font-semibold tabular-nums">
                {row.value}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The product, one tab per area, filled with sample data on a dark panel. */
export function ProductTour(): JSX.Element {
  return (
    <section aria-label="Product tour" className={`${HOME_CONTAINER} pb-14`}>
      <div className="relative isolate overflow-hidden rounded-2xl bg-neutral-900 px-4 py-10 sm:px-8 sm:py-14">
        <CalmBackdrop onDark />
        <h2 className="mx-auto max-w-2xl text-center text-3xl leading-[1.15] font-medium tracking-tight text-balance text-white sm:text-[2.6rem]">
          {USE_TOUR_HEADING}
        </h2>
        <Tabs defaultValue={TOUR_STEPS[0]?.value} className="mt-8 flex-col gap-6">
          <TabsList className="w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
            {TOUR_STEPS.map(step => (
              <TabsTrigger key={step.value} value={step.value} className={TAB_PILL}>
                {step.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TOUR_STEPS.map(step => (
            <TabsContent key={step.value} value={step.value}>
              <p className="mb-4 text-center text-[14px] text-white/85">{step.caption}</p>
              <div className="grid gap-4 md:grid-cols-2">
                {step.panels.map(panel => (
                  <Panel key={panel.title} panel={panel} wide={step.panels.length === 1} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <p className="mt-6 text-center text-[13px] text-white/75">{TOUR_DISCLAIMER}</p>
      </div>
    </section>
  )
}
