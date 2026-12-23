'use client'

import { ChevronDown } from 'lucide-react'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { cn } from '@/lib/utils'

import { marketOptions } from './markets'

interface MarketSelectProps {
  value: string
  onChange: (value: string) => void
  disabled: boolean
}

/** The brand's main market, picked from general regions. */
export function MarketSelect({ value, onChange, disabled }: MarketSelectProps): JSX.Element {
  return (
    <div className="space-y-1 sm:col-span-2">
      <label htmlFor="profile-markets" className="text-foreground text-xs font-medium">
        Main market
      </label>
      <div className="relative">
        <select
          id="profile-markets"
          value={value}
          disabled={disabled}
          onChange={e => onChange(e.target.value)}
          className={cn(ONBOARDING_INPUT_CLASS, 'cursor-pointer appearance-none pr-9')}
        >
          <option value="">Choose a region</option>
          {marketOptions(value).map(market => (
            <option key={market} value={market}>
              {market}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-400"
          aria-hidden
        />
      </div>
      <p className="text-[11px] text-neutral-400">
        Prompts, competitors and share of voice are measured for this region.
      </p>
    </div>
  )
}
