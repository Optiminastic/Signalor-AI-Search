import { SignalorMark } from '@/components/SignalorMark'
import { cn } from '@/lib/utils'

import type { StepPicture } from './step-pictures'

const RAIL_TILES = 8

interface StepPicturePanelProps {
  step: StepPicture
  /** The brand in the window's breadcrumb. */
  brand?: string
  /** False when the page shows the user's own data. */
  sample?: boolean
}

/** The app's side menu as blank tiles, with only the open page's icon drawn. */
function Rail({ step }: { step: StepPicture }): JSX.Element {
  const Icon = step.icon
  return (
    <div className="flex w-[60px] shrink-0 flex-col items-center gap-2.5 py-3">
      <span className="bg-card mb-1 grid size-10 place-items-center rounded-lg">
        <SignalorMark className="text-primary size-6" />
      </span>
      {Array.from({ length: RAIL_TILES }, (_, tile) => (
        <span
          key={tile}
          className={cn(
            'text-foreground grid size-10 place-items-center rounded-lg',
            tile === step.tile ? 'bg-card shadow-sm' : 'bg-card/45',
          )}
        >
          {tile === step.tile && <Icon size={18} />}
        </span>
      ))}
    </div>
  )
}

function Breadcrumb({ step, brand, sample }: Required<StepPicturePanelProps>): JSX.Element {
  return (
    <div className="border-border flex h-14 shrink-0 items-center gap-2.5 border-b px-6 text-[14px]">
      <span className="bg-foreground text-background grid size-6 place-items-center rounded-full text-[12px] font-medium">
        {brand.charAt(0)}
      </span>
      <span className="text-foreground max-w-[40%] truncate font-medium">{brand}</span>
      <span className="text-muted-foreground/50">/</span>
      <span className="text-foreground font-medium">{step.page}</span>
      {sample && (
        <span className="bg-muted text-muted-foreground ml-auto shrink-0 rounded-md px-2 text-[12px] leading-6 font-medium">
          Sample data
        </span>
      )}
    </div>
  )
}

/**
 * The right half of a sign-up or onboarding step: the product, open on the page that step
 * sets up, running off the card's right and bottom edges. It is only looked at: `inert`
 * keeps clicks and the keyboard with the form. Hidden below lg, where the form needs the room.
 */
export function StepPicturePanel({
  step,
  brand = 'Northwind',
  sample = true,
}: StepPicturePanelProps): JSX.Element {
  return (
    <aside inert className="hidden h-svh p-3 lg:flex">
      <div className="from-primary-strong to-primary relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-linear-to-br">
        <div
          aria-hidden
          className="absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.22)_1px,transparent_1.4px)] [mask-image:linear-gradient(200deg,#000,transparent_70%)] [background-size:7px_7px]"
        />
        <div className="absolute top-10 right-0 bottom-0 left-10 flex overflow-hidden rounded-tl-2xl bg-white/75 shadow-md xl:top-12 xl:left-12 dark:bg-white/15">
          <Rail step={step} />
          <div className="bg-background flex min-w-0 flex-1 flex-col rounded-tl-xl">
            <Breadcrumb step={step} brand={brand} sample={sample} />
            <div className="animate-showcase-rise min-h-0 flex-1 overflow-hidden p-6 [zoom:0.88] motion-reduce:animate-none [&_[data-example-tag]]:hidden">
              <p className="text-foreground text-[22px] font-semibold tracking-tight">
                {step.page}
              </p>
              <p className="text-muted-foreground mt-0.5 mb-5 text-[14px]">{step.caption}</p>
              <div className="@container flex flex-col gap-4 [&_.ui-atrc]:max-w-none! [&_.ui-dfc]:max-w-none!">
                {step.picture}
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
