'use client'

import { CompetitorList } from './competitor-list'
import { MarketSelect } from './market-select'
import { ProductList } from './product-list'
import { PROFILE_TEXT_FIELDS, ProfileField } from './profile-field'
import type { ProfileValues } from './profile-fields'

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
        {PROFILE_TEXT_FIELDS.map(spec => (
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
