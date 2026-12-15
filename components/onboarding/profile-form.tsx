'use client'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { cn } from '@/lib/utils'

import type { ProfileValues } from './profile-fields'

interface FieldSpec {
  key: keyof ProfileValues
  label: string
  hint: string
  rows?: number
}

const FIELDS: FieldSpec[] = [
  {
    key: 'summary',
    label: 'What you do',
    hint: '2-3 sentences: what you sell and to whom.',
    rows: 3,
  },
  { key: 'category', label: 'Category', hint: 'For example "IT services and consulting".' },
  { key: 'products', label: 'Products and services', hint: 'One per line.', rows: 3 },
  { key: 'buyers', label: 'Who buys', hint: 'For example "CIOs at large banks".' },
  { key: 'markets', label: 'Markets', hint: 'Countries or regions, separated by commas.' },
  { key: 'differentiators', label: 'What sets you apart', hint: 'One per line.', rows: 2 },
  {
    key: 'competitors',
    label: 'Direct competitors',
    hint: 'One per line: name, website.',
    rows: 3,
  },
]

const TEXTAREA_CLASS = 'h-auto py-2 leading-relaxed resize-y'

interface ProfileFormProps {
  values: ProfileValues
  onChange: (values: ProfileValues) => void
  disabled: boolean
}

/** Editable brand profile: one labelled field per fact, empty when we found nothing. */
export function ProfileForm({ values, onChange, disabled }: ProfileFormProps): JSX.Element {
  return (
    <div className="space-y-3">
      {FIELDS.map(({ key, label, hint, rows }) => {
        const id = `profile-${key}`
        const props = {
          id,
          value: values[key],
          disabled,
          placeholder: hint,
          onChange: (e: { target: { value: string } }): void =>
            onChange({ ...values, [key]: e.target.value }),
        }
        return (
          <div key={key} className="space-y-1">
            <label htmlFor={id} className="text-foreground text-xs font-medium">
              {label}
            </label>
            {rows ? (
              <textarea
                rows={rows}
                {...props}
                className={cn(ONBOARDING_INPUT_CLASS, TEXTAREA_CLASS)}
              />
            ) : (
              <input {...props} className={ONBOARDING_INPUT_CLASS} />
            )}
          </div>
        )
      })}
    </div>
  )
}
