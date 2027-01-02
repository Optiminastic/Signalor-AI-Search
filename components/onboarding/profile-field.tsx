import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { cn } from '@/lib/utils'

import type { ProfileValues } from './profile-fields'

export type FieldKey = Exclude<keyof ProfileValues, 'competitors' | 'markets' | 'products'>

export interface FieldSpec {
  key: FieldKey
  label: string
  hint: string
  rows?: number
  /** Takes the full width of the fields column instead of half. */
  wide?: boolean
}

/** The profile's text fields, in the order they are shown. */
export const PROFILE_TEXT_FIELDS: FieldSpec[] = [
  {
    key: 'summary',
    label: 'What you do',
    hint: '2-3 sentences: what you sell and to whom.',
    rows: 3,
    wide: true,
  },
  { key: 'category', label: 'Category', hint: 'For example "IT services and consulting".' },
  { key: 'buyers', label: 'Who buys', hint: 'For example "CIOs at large banks".' },
  {
    key: 'differentiators',
    label: 'What sets you apart',
    hint: 'One per line.',
    rows: 3,
    wide: true,
  },
]

const TEXTAREA_CLASS = 'h-auto py-2 leading-relaxed resize-none'

interface ProfileFieldProps {
  spec: FieldSpec
  value: string
  disabled: boolean
  onChange: (value: string) => void
}

/** One text field of the brand profile, with its label. */
export function ProfileField({ spec, value, disabled, onChange }: ProfileFieldProps): JSX.Element {
  const { key, label, hint, rows, wide } = spec
  const id = `profile-${key}`
  const props = {
    id,
    value,
    disabled,
    placeholder: hint,
    onChange: (e: { target: { value: string } }): void => onChange(e.target.value),
  }
  return (
    <div className={cn('space-y-1', wide && 'sm:col-span-2')}>
      <label htmlFor={id} className="text-foreground text-xs font-medium">
        {label}
      </label>
      {rows ? (
        <textarea rows={rows} {...props} className={cn(ONBOARDING_INPUT_CLASS, TEXTAREA_CLASS)} />
      ) : (
        <input {...props} className={ONBOARDING_INPUT_CLASS} />
      )}
    </div>
  )
}
