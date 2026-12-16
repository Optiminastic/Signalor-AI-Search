'use client'

import { Select } from 'radix-ui'
import { Controller, type Control, type UseFormRegisterReturn } from 'react-hook-form'

import {
  GROWTH_FIELD_CLASS,
  GrowthLeadField,
} from '@/features/site/components/growth-lead/growth-lead-field'
import { Check, ChevronDown } from '@/features/site/components/icons'
import { cn } from '@/features/site/lib/utils'
import {
  GROWTH_LEAD_LIMITS,
  GROWTH_SERVICES,
  type GrowthLeadField as FieldName,
  type GrowthLeadInput,
} from '@/features/site/lib/api/growth-lead'

type TextFieldName = Exclude<FieldName, 'service' | 'goals'>

interface TextFieldConfig {
  name: TextFieldName
  label: string
  placeholder: string
  type: 'text' | 'email' | 'url'
  autoComplete: string
  maxLength: number
}

export const TEXT_FIELDS: readonly TextFieldConfig[] = [
  {
    name: 'full_name',
    label: 'Full name',
    placeholder: 'Jane Cooper',
    type: 'text',
    autoComplete: 'name',
    maxLength: GROWTH_LEAD_LIMITS.fullName,
  },
  {
    name: 'email',
    label: 'Work email',
    placeholder: 'jane@acme.com',
    type: 'email',
    autoComplete: 'email',
    maxLength: GROWTH_LEAD_LIMITS.email,
  },
  {
    name: 'company_name',
    label: 'Company / brand name',
    placeholder: 'Acme',
    type: 'text',
    autoComplete: 'organization',
    maxLength: GROWTH_LEAD_LIMITS.companyName,
  },
  {
    name: 'website',
    label: 'Website URL',
    placeholder: 'acme.com',
    type: 'url',
    autoComplete: 'url',
    maxLength: GROWTH_LEAD_LIMITS.website,
  },
]

function describedBy(id: string, error?: string): string | undefined {
  return error ? `${id}-error` : undefined
}

interface TextInputProps {
  config: TextFieldConfig
  registration: UseFormRegisterReturn
  error?: string
}

export function TextInput({ config, registration, error }: TextInputProps): JSX.Element {
  const { name, label, placeholder, type, autoComplete, maxLength } = config
  const isFreeText = type === 'text'
  return (
    <GrowthLeadField id={name} label={label} error={error}>
      <input
        id={name}
        type={type}
        inputMode={isFreeText ? undefined : type}
        autoComplete={autoComplete}
        autoCapitalize={isFreeText ? undefined : 'off'}
        spellCheck={isFreeText ? undefined : false}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(name, error)}
        className={GROWTH_FIELD_CLASS}
        {...registration}
      />
    </GrowthLeadField>
  )
}

interface FieldInputProps {
  registration: UseFormRegisterReturn
  error?: string
}

function ServiceOption({ value, label }: { value: string; label: string }): JSX.Element {
  return (
    <Select.Item
      value={value}
      className="text-foreground data-[highlighted]:bg-primary/8 data-[state=checked]:text-primary-ink relative flex h-9 cursor-pointer items-center rounded-md pr-8 pl-3 text-[14px] outline-none select-none"
    >
      <Select.ItemText>{label}</Select.ItemText>
      <Select.ItemIndicator className="absolute right-2.5">
        <Check className="text-primary h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
      </Select.ItemIndicator>
    </Select.Item>
  )
}

interface ServiceSelectProps {
  control: Control<GrowthLeadInput>
  error?: string
}

/**
 * Styled dropdown (Radix Select), as on the Talk to sales form. Bound through
 * react-hook-form's Controller, so the value and validation are the same as with
 * the browser's own select.
 */
export function ServiceSelect({ control, error }: ServiceSelectProps): JSX.Element {
  return (
    <GrowthLeadField id="service" label="What are you looking to improve?" error={error}>
      <Controller
        name="service"
        control={control}
        render={({ field }) => (
          <Select.Root
            name={field.name}
            value={field.value || undefined}
            onValueChange={field.onChange}
          >
            <Select.Trigger
              id="service"
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy('service', error)}
              className={cn(
                GROWTH_FIELD_CLASS,
                'flex h-10 cursor-pointer items-center justify-between gap-2 py-0 text-left data-[placeholder]:text-neutral-400',
              )}
            >
              <Select.Value placeholder="Select a service" />
              <Select.Icon>
                <ChevronDown className="text-foreground h-4 w-4" aria-hidden />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content
                position="popper"
                sideOffset={6}
                className="z-50 max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow-[0_12px_32px_-12px_rgba(16,24,40,0.25)]"
              >
                <Select.Viewport>
                  {GROWTH_SERVICES.map(s => (
                    <ServiceOption key={s.value} value={s.value} label={s.label} />
                  ))}
                </Select.Viewport>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        )}
      />
    </GrowthLeadField>
  )
}

export function GoalsTextarea({ registration, error }: FieldInputProps): JSX.Element {
  return (
    <GrowthLeadField id="goals" label="Tell us about your goals" optional error={error}>
      <textarea
        id="goals"
        rows={4}
        maxLength={GROWTH_LEAD_LIMITS.goals}
        placeholder="e.g. We want to show up in ChatGPT and Google AI Overviews when people compare tools in our category."
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy('goals', error)}
        className={`${GROWTH_FIELD_CLASS} min-h-24 resize-y leading-relaxed`}
        {...registration}
      />
    </GrowthLeadField>
  )
}
