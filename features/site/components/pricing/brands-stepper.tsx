'use client'

import {
  MAX_BRANDS,
  MIN_BRANDS,
  brandsLabel,
  perBrandCaption,
} from '@/features/site/lib/brand-quantity'
import { cn } from '@/features/site/lib/utils'

const STEP_BUTTON_CLASS =
  'bg-card text-foreground ring-border hover:bg-muted/60 inline-flex h-9 w-9 items-center justify-center rounded-md text-base font-semibold shadow-sm ring-1 shadow-black/5 transition-colors disabled:cursor-not-allowed disabled:opacity-50'

export interface BrandsStepperProps {
  value: number
  onChange: (next: number) => void
  /** Formatted price of one brand, for example "£69.99". */
  unitPrice: string
  disabled?: boolean
}

/** Lets an agency pick how many brands one subscription covers. */
export function BrandsStepper({
  value,
  onChange,
  unitPrice,
  disabled = false,
}: BrandsStepperProps): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-foreground text-[13px] font-medium">Brands</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Remove a brand"
            className={STEP_BUTTON_CLASS}
            disabled={disabled || value <= MIN_BRANDS}
            onClick={() => onChange(value - 1)}
          >
            -
          </button>
          <span
            aria-live="polite"
            className={cn(
              'text-foreground min-w-[4.5rem] text-center text-sm font-semibold tabular-nums',
            )}
          >
            {brandsLabel(value)}
          </span>
          <button
            type="button"
            aria-label="Add a brand"
            className={STEP_BUTTON_CLASS}
            disabled={disabled || value >= MAX_BRANDS}
            onClick={() => onChange(value + 1)}
          >
            +
          </button>
        </div>
      </div>
      <p className="text-muted-foreground text-xs leading-snug">
        {perBrandCaption(value, unitPrice)}
      </p>
    </div>
  )
}
