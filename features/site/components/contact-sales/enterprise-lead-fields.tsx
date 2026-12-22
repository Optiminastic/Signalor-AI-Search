'use client'

import { Select } from 'radix-ui'
import type { ReactNode } from 'react'

import { Check, ChevronDown } from '@/features/site/components/icons'
import { cn } from '@/features/site/lib/utils'

import type { LeadFormKey } from './use-enterprise-lead-form'

export const LEAD_FIELD_CLASS =
  'block w-full rounded-lg border border-black/10 bg-white px-3.5 text-[14px] text-foreground shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-neutral-400 hover:border-black/20 focus:border-primary focus:ring-3 focus:ring-primary/10 aria-invalid:border-destructive aria-invalid:focus:ring-destructive/10'

interface LeadFieldProps {
  id: LeadFormKey
  label: string
  required?: boolean
  error?: string
  children: ReactNode
}

/** Label, control and (when set) the error line under it. */
export function LeadField({ id, label, required, error, children }: LeadFieldProps): JSX.Element {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="text-foreground block text-[13.5px] font-medium">
        {label}
        {required ? (
          <span className="text-primary ml-1 align-[-2px] text-[16px] leading-none" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-destructive text-[12px] leading-tight">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function errorProps(
  id: LeadFormKey,
  error?: string,
): { 'aria-invalid': boolean; 'aria-describedby': string | undefined } {
  return { 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${id}-error` : undefined }
}

export interface LeadTextInputProps {
  id: LeadFormKey
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  required?: boolean
  inputProps?: React.ComponentProps<'input'>
}

export function LeadTextInput({
  id,
  label,
  value,
  onChange,
  error,
  required,
  inputProps,
}: LeadTextInputProps): JSX.Element {
  return (
    <LeadField id={id} label={label} required={required} error={error}>
      <input
        id={id}
        name={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        className={cn(LEAD_FIELD_CLASS, 'h-10')}
        {...errorProps(id, error)}
        {...inputProps}
      />
    </LeadField>
  )
}

export interface LeadSelectProps {
  id: LeadFormKey
  label: string
  value: string
  onChange: (value: string) => void
  options: ReadonlyArray<{ value: string; label: string }>
}

/**
 * Styled dropdown (Radix Select): the trigger matches the text inputs and the
 * list opens as a card the width of the field, instead of the browser's own
 * oversized popup. An empty value shows the "Select…" placeholder.
 */
export function LeadSelect({ id, label, value, onChange, options }: LeadSelectProps): JSX.Element {
  const placeholder = options.find(o => o.value === '')?.label ?? 'Select…'
  return (
    <LeadField id={id} label={label}>
      <Select.Root name={id} value={value || undefined} onValueChange={onChange}>
        <Select.Trigger
          id={id}
          className={cn(
            LEAD_FIELD_CLASS,
            'data-[placeholder]:text-foreground/80 flex h-10 cursor-pointer items-center justify-between gap-2 text-left',
          )}
        >
          <Select.Value placeholder={placeholder} />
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
              {options
                .filter(o => o.value !== '')
                .map(o => (
                  <LeadSelectItem key={o.value} value={o.value} label={o.label} />
                ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </LeadField>
  )
}

function LeadSelectItem({ value, label }: { value: string; label: string }): JSX.Element {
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

/**
 * Off-screen field that people never see or tab into. Bots that fill every
 * input fill this one too, and the backend quietly drops those submissions.
 * Uncontrolled on purpose: it is read from the DOM on submit, so a bot that sets
 * the value without firing React's change event is still caught.
 */
export function HoneypotField(): JSX.Element {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="company_url">Company URL</label>
      <input
        id="company_url"
        name="company_url"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  )
}
