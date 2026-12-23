'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  TOUR_DISCLAIMER,
  TOUR_STEPS,
  type TourPanel,
} from '@/features/site/components/campaign/tour-content'
import { HOME_CONTAINER } from '@/features/site/components/home/home-styles'
import { cn } from '@/lib/utils'

function Panel({ panel, wide }: { panel: TourPanel; wide: boolean }): JSX.Element {
  return (
    <div
      className={cn(
        'bg-card ring-border rounded-2xl p-5 shadow-sm ring-1 shadow-black/5',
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
            <span className="text-foreground shrink-0 text-[13.5px] font-semibold tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The product, one tab per area, filled with sample data. */
export function ProductTour(): JSX.Element {
  return (
    <section aria-label="Product tour" className={`${HOME_CONTAINER} pb-14`}>
      <Tabs defaultValue={TOUR_STEPS[0]?.value} className="flex-col gap-6">
        <TabsList className="w-full flex-wrap justify-center gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
          {TOUR_STEPS.map(step => (
            <TabsTrigger
              key={step.value}
              value={step.value}
              className="bg-background ring-border data-active:ring-foreground/40 h-auto flex-none flex-col items-start gap-0 rounded-lg px-4 py-2 ring-1"
            >
              <span className="text-[13.5px] font-semibold">{step.label}</span>
              <span className="text-muted-foreground text-[12px]">{step.caption}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        {TOUR_STEPS.map(step => (
          <TabsContent key={step.value} value={step.value}>
            <div className="grid gap-4 md:grid-cols-2">
              {step.panels.map(panel => (
                <Panel key={panel.title} panel={panel} wide={step.panels.length === 1} />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <p className="text-muted-foreground mt-4 text-center text-[13px]">{TOUR_DISCLAIMER}</p>
    </section>
  )
}
