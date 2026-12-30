'use client'

import { REGION_OPTIONS, type PricingRegion } from '@/features/site/components/pricing/regions'
import { cn } from '@/features/site/lib/utils'

interface RegionSwitchProps {
  region: PricingRegion
  onSelect: (region: PricingRegion) => void
  className?: string
}

/** A small control so a visitor can see another country's prices, such as a UK buyer on a VPN. */
export function RegionSwitch({ region, onSelect, className }: RegionSwitchProps): JSX.Element {
  return (
    <div
      className={cn(
        'bg-muted/70 inline-flex items-center rounded-full p-0.5 ring-1 ring-black/10',
        className,
      )}
      role="group"
      aria-label="Choose the country whose prices to show"
    >
      {REGION_OPTIONS.map(option => {
        const active = region === option.value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            aria-pressed={active}
            className={cn(
              'focus-visible:ring-primary/40 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none',
              active
                ? 'bg-card text-foreground shadow-sm shadow-black/5'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
