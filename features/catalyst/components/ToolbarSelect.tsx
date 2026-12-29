'use client'

import * as Select from '@radix-ui/react-select'

import { PLAN_OUTLINE_BUTTON } from '@/features/catalyst/components/plan/plan-styles'
import { Check, ChevronDown } from '@/lib/icons'

export interface ToolbarSelectProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  /** No outline, for a row of several filters. */
  quiet?: boolean
}

const QUIET_BUTTON =
  'inline-flex h-[34px] items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-[13px] ' +
  'font-medium whitespace-nowrap text-[var(--cat-ink)] transition-colors hover:bg-[var(--cat-hover)]'

/** Opens under the control, at least as wide, and scrolls inside when the list is long. */
const LIST_CLASS =
  'z-[70] max-h-[min(320px,var(--radix-select-content-available-height))] ' +
  'min-w-[var(--radix-select-trigger-width)] max-w-[min(360px,calc(100vw-24px))] overflow-hidden ' +
  'rounded-xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] ' +
  'shadow-[0_12px_32px_-8px_rgba(16,24,40,0.18)]'
const OPTION_CLASS =
  'flex cursor-pointer items-center justify-between gap-4 rounded-lg px-2.5 py-2 text-[13px] ' +
  'text-[var(--cat-ink)] outline-none select-none data-[highlighted]:bg-[var(--cat-hover)] ' +
  'data-[state=checked]:font-medium'

/** The list doesn't allow an empty value, and "all" options use one, so each is keyed. */
const keyOf = (value: string): string => `v:${value}`

function Options({ options }: Pick<ToolbarSelectProps<string>, 'options'>): JSX.Element {
  return (
    <Select.Portal>
      <Select.Content
        position="popper"
        sideOffset={6}
        collisionPadding={12}
        className={LIST_CLASS}
        // Drawn at the end of the page, outside the dashboard frame that sets the typeface.
        style={{ fontFamily: 'var(--font-boardui), sans-serif' }}
      >
        <Select.Viewport className="p-1">
          {options.map(o => (
            <Select.Item key={o.value} value={keyOf(o.value)} className={OPTION_CLASS}>
              <Select.ItemText>{o.label}</Select.ItemText>
              <Select.ItemIndicator className="shrink-0">
                <Check size={14} className="text-[#e04a3d]" aria-hidden />
              </Select.ItemIndicator>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Portal>
  )
}

/** A dropdown in the dashboard's own style: the toolbar's outline control with a themed list. */
export function ToolbarSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  quiet = false,
}: ToolbarSelectProps<T>): JSX.Element {
  const pick = (key: string): void => {
    const picked = options.find(o => keyOf(o.value) === key)
    if (picked) onChange(picked.value)
  }
  return (
    <Select.Root value={keyOf(value)} onValueChange={pick}>
      <Select.Trigger
        aria-label={label}
        className={`${quiet ? QUIET_BUTTON : PLAN_OUTLINE_BUTTON} group max-w-full cursor-pointer justify-between outline-none focus-visible:border-[var(--cat-ink-3)] data-[state=open]:border-[var(--cat-ink-3)]`}
      >
        <span className="min-w-0 truncate">
          {/* Named here, so the choice shows before the list has loaded. */}
          <Select.Value>{options.find(o => o.value === value)?.label}</Select.Value>
        </span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          aria-hidden
          className="shrink-0 text-[var(--cat-ink-3)] transition-transform group-data-[state=open]:rotate-180"
        />
      </Select.Trigger>
      <Options options={options} />
    </Select.Root>
  )
}
