'use client'

import * as Select from '@radix-ui/react-select'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { Check, ChevronDown } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { marketOptions } from './markets'

/** Opens under the field (above it when there's no room), as wide as the field, and scrolls. */
const LIST_CLASS =
  'z-50 max-h-[min(300px,var(--radix-select-content-available-height))] ' +
  'w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-neutral-200 ' +
  'bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.16)]'
const OPTION_CLASS =
  'text-foreground flex cursor-pointer items-center justify-between rounded-md px-2.5 py-2 ' +
  'text-[13px] outline-none select-none data-[highlighted]:bg-neutral-100 ' +
  'data-[state=checked]:font-medium'

function MarketList({ value }: { value: string }): JSX.Element {
  return (
    <Select.Portal>
      <Select.Content position="popper" sideOffset={6} collisionPadding={12} className={LIST_CLASS}>
        <Select.Viewport className="p-1">
          {marketOptions(value).map(market => (
            <Select.Item key={market} value={market} className={OPTION_CLASS}>
              <Select.ItemText>{market}</Select.ItemText>
              <Select.ItemIndicator>
                <Check className="text-primary h-4 w-4" aria-hidden />
              </Select.ItemIndicator>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Portal>
  )
}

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
      <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
        <Select.Trigger
          id="profile-markets"
          className={cn(
            ONBOARDING_INPUT_CLASS,
            'group data-[placeholder]:text-muted-foreground flex cursor-pointer items-center justify-between text-left',
          )}
        >
          <Select.Value placeholder="Choose a region" />
          <ChevronDown
            className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </Select.Trigger>
        <MarketList value={value} />
      </Select.Root>
      <p className="text-[11px] text-neutral-400">
        Prompts, competitors and share of voice are measured for this region.
      </p>
    </div>
  )
}
