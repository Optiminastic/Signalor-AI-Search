'use client'

import { ONBOARDING_INPUT_CLASS } from '@/components/onboarding/input-class'
import { cn } from '@/lib/utils'

import { CompetitorList } from './competitor-list'
import { MarketSelect } from './market-select'
import { ProductList } from './product-list'
import type { ProfileValues } from './profile-fields'

type FieldKey = Exclude<keyof ProfileValues, 'competitors' | 'markets' | 'products'>

interface FieldSpec {
  key: FieldKey
  label: string
  hint: string
  rows?: number
  /** Takes the full width of the fields column instead of half. */
  wide?: boolean
}

const FIELDS: FieldSpec[] = [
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

function ProfileField({ spec, value, disabled, onChange }: ProfileFieldProps): JSX.Element {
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

interface ProfileFormProps {
  values: ProfileValues
  onChange: (values: ProfileValues) => void
  disabled: boolean
  /** Competitors for a newly picked market are being fetched. */
  suggesting?: boolean
  /** The most products the plan allows, null for no limit. */
  maxProducts: number | null
}

/** Editable brand profile: the facts, competitors with their logos, then products with their links. */
export function ProfileForm({
  values,
  onChange,
  disabled,
  suggesting = false,
  maxProducts,
}: ProfileFormProps): JSX.Element {
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      <div className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-3">
        {FIELDS.map(spec => (
          <ProfileField
            key={spec.key}
            spec={spec}
            value={values[spec.key]}
            disabled={disabled}
            onChange={value => onChange({ ...values, [spec.key]: value })}
          />
        ))}
        <MarketSelect
          value={values.markets}
          disabled={disabled}
          onChange={markets => onChange({ ...values, markets })}
        />
      </div>
      <div className="lg:col-span-2">
        <CompetitorList
          value={values.competitors}
          disabled={disabled || suggesting}
          loading={suggesting}
          onChange={competitors => onChange({ ...values, competitors })}
        />
      </div>
      <div className="min-w-0 lg:col-span-5">
        <ProductList
          value={values.products}
          max={maxProducts}
          disabled={disabled}
          onChange={products => onChange({ ...values, products })}
        />
      </div>
    </div>
  )
}
