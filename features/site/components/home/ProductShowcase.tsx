'use client'

import Image from 'next/image'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HOME_PHOTOS } from '@/features/site/components/home/home-photos'
import { SHOWCASE_STEPS, type ShowcaseStep } from '@/features/site/components/home/showcase-steps'

/**
 * A rounded corner piece in the page colour that hides the photo outside a
 * quarter circle, giving the notch and the panel their rounded corners. `at`
 * is the corner the circle is centred on (as a CSS position).
 */
const CORNER =
  'pointer-events-none absolute size-4 bg-[radial-gradient(circle_at_var(--at),transparent_15.5px,var(--home-canvas)_16px)]'

function PanelFill(): JSX.Element {
  const photo = HOME_PHOTOS.showcase
  return (
    <div aria-hidden className="bg-muted absolute inset-0 -z-10 overflow-hidden rounded-b-2xl">
      {photo ? (
        <Image src={photo} alt="" fill sizes="100vw" className="object-cover" priority />
      ) : (
        <div className="home-grid-bg absolute inset-0 opacity-70" />
      )}
    </div>
  )
}

function StepChips(): JSX.Element {
  return (
    <TabsList className="h-auto gap-1.5 bg-transparent p-0">
      {SHOWCASE_STEPS.map((step, index) => (
        <TabsTrigger
          key={step.value}
          value={step.value}
          className="bg-background/85 ring-border data-active:ring-foreground/25 h-8 flex-none rounded-lg px-2.5 text-[12.5px] shadow-xs ring-1 backdrop-blur-sm data-active:shadow-sm"
        >
          <span className="bg-muted text-muted-foreground in-data-active:bg-primary-strong grid size-4 place-items-center rounded-[4px] text-[10px] font-bold tabular-nums in-data-active:text-white">
            {index + 1}
          </span>
          {step.label}
        </TabsTrigger>
      ))}
    </TabsList>
  )
}

/** The raised tab on the panel's top edge that holds the step chips. */
function Notch(): JSX.Element {
  return (
    <div className="flex h-14">
      <div className="flex-1 rounded-br-2xl bg-[var(--home-canvas)]" />
      <div className="relative flex items-center px-3">
        <span className={`${CORNER} top-0 left-0 [--at:100%_100%]`} />
        <span className={`${CORNER} top-0 right-0 [--at:0_100%]`} />
        <StepChips />
      </div>
      <div className="flex-1 rounded-bl-2xl bg-[var(--home-canvas)]" />
    </div>
  )
}

function Screenshot({ step, first }: { step: ShowcaseStep; first: boolean }): JSX.Element {
  return (
    <TabsContent value={step.value} className="mx-auto w-full max-w-5xl">
      <div className="ring-foreground/10 relative aspect-[16/7] overflow-hidden rounded-t-xl bg-white shadow-md ring-1 shadow-black/5">
        <Image
          src={step.image}
          alt={step.alt}
          fill
          sizes="(min-width: 1024px) 1024px, 92vw"
          className="-translate-y-[3px] scale-[1.006] object-cover object-top"
          priority={first}
        />
      </div>
    </TabsContent>
  )
}

/**
 * The product, framed on a photo panel. The chips in the raised tab switch the
 * screenshot between the steps of the workflow.
 */
export function ProductShowcase(): JSX.Element {
  return (
    <section aria-label="Signalor product tour" className="mx-auto w-full max-w-7xl px-3 sm:px-6">
      <Tabs defaultValue={SHOWCASE_STEPS[0]?.value} className="w-full gap-0">
        <div className="relative isolate w-full">
          <PanelFill />
          <Notch />
          <span className={`${CORNER} top-14 left-0 [--at:100%_100%]`} />
          <span className={`${CORNER} top-14 right-0 [--at:0_100%]`} />
          <div className="flex overflow-hidden rounded-b-2xl px-[5%] pt-4">
            {SHOWCASE_STEPS.map((step, index) => (
              <Screenshot key={step.value} step={step} first={index === 0} />
            ))}
          </div>
        </div>
      </Tabs>
    </section>
  )
}
