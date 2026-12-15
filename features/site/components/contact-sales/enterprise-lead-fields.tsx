'use client'

import type { ReactNode } from 'react'

import { Input } from '@/features/site/components/ui/input'
import { Label } from '@/features/site/components/ui/label'

import type { LeadFormKey } from './use-enterprise-lead-form'

export const LEAD_FIELD_CLASS =
  'w-full rounded-none border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary aria-invalid:border-destructive'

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
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? ' *' : null}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-destructive text-[12.5px]">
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
      <Input
        id={id}
        name={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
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

export function LeadSelect({ id, label, value, onChange, options }: LeadSelectProps): JSX.Element {
  return (
    <LeadField id={id} label={label}>
      <select
        id={id}
        name={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={LEAD_FIELD_CLASS}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </LeadField>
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
