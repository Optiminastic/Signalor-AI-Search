'use client'

import { Button } from '@/features/site/components/ui/button'
import { Label } from '@/features/site/components/ui/label'
import { SignalorLoader } from '@/features/site/components/ui/signalor-loader'
import { LEAD_LIMITS, TEAM_SIZES } from '@/features/site/lib/enterprise-lead-validation'
import { cn } from '@/features/site/lib/utils'

import {
  HoneypotField,
  LEAD_FIELD_CLASS,
  LeadField,
  LeadSelect,
  LeadTextInput,
  errorProps,
} from './enterprise-lead-fields'
import type { EnterpriseLeadFormState } from './use-enterprise-lead-form'

const SUPPORT_LEVELS = [
  { value: '', label: 'Select…' },
  { value: 'self_serve', label: 'Self-serve' },
  { value: 'managed', label: 'Managed / agency-style' },
  { value: 'dedicated', label: 'Dedicated team' },
]

const CURRENCIES = ['GBP', 'USD', 'EUR', 'INR'].map(c => ({ value: c, label: c }))

const TEAM_SIZE_OPTIONS = [
  { value: '', label: 'Select…' },
  ...TEAM_SIZES.map(size => ({ value: size, label: size.replace('-', '–') })),
]

const AI_ENGINES = [
  { value: 'chatgpt', label: 'ChatGPT' },
  { value: 'gemini', label: 'Gemini' },
  { value: 'perplexity', label: 'Perplexity' },
  { value: 'claude', label: 'Claude' },
  { value: 'google', label: 'Google AI' },
  { value: 'bing', label: 'Bing / Copilot' },
]

interface SectionProps {
  state: EnterpriseLeadFormState
}

function BrandFields({ state }: SectionProps): JSX.Element {
  const { form, errors, update } = state
  return (
    <>
      <LeadTextInput
        id="brand_name"
        label="Brand name"
        required
        value={form.brand_name}
        onChange={v => update('brand_name', v)}
        error={errors.brand_name}
        inputProps={{ placeholder: 'Acme Inc.', maxLength: LEAD_LIMITS.brandName }}
      />
      <LeadTextInput
        id="website"
        label="Website / domain"
        required
        value={form.website}
        onChange={v => update('website', v)}
        error={errors.website}
        inputProps={{ placeholder: 'acme.com', maxLength: 255, inputMode: 'url' }}
      />
    </>
  )
}

function ContactFields({ state }: SectionProps): JSX.Element {
  const { form, errors, update } = state
  return (
    <>
      <LeadTextInput
        id="email"
        label="Work email"
        required
        value={form.email}
        onChange={v => update('email', v)}
        error={errors.email}
        inputProps={{ type: 'email', placeholder: 'you@acme.com', autoComplete: 'email' }}
      />
      <LeadSelect
        id="team_size"
        label="Team size"
        value={form.team_size}
        onChange={v => update('team_size', v)}
        options={TEAM_SIZE_OPTIONS}
      />
    </>
  )
}

function CountFields({ state }: SectionProps): JSX.Element {
  const { form, errors, update } = state
  return (
    <>
      <LeadTextInput
        id="prompts_required"
        label="Number of prompts required"
        value={form.prompts_required}
        onChange={v => update('prompts_required', v)}
        error={errors.prompts_required}
        inputProps={{
          type: 'number',
          min: 1,
          max: LEAD_LIMITS.maxPrompts,
          placeholder: 'e.g. 100',
        }}
      />
      <LeadTextInput
        id="brands_count"
        label="Number of brands / domains"
        value={form.brands_count}
        onChange={v => update('brands_count', v)}
        error={errors.brands_count}
        inputProps={{ type: 'number', min: 1, max: LEAD_LIMITS.maxBrands, placeholder: 'e.g. 5' }}
      />
    </>
  )
}

function PlanFields({ state }: SectionProps): JSX.Element {
  const { form, update } = state
  return (
    <>
      <LeadSelect
        id="support_level"
        label="Required support level"
        value={form.support_level}
        onChange={v => update('support_level', v)}
        options={SUPPORT_LEVELS}
      />
      <LeadSelect
        id="preferred_currency"
        label="Preferred currency"
        value={form.preferred_currency}
        onChange={v => update('preferred_currency', v)}
        options={CURRENCIES}
      />
    </>
  )
}

function InvestmentField({ state }: SectionProps): JSX.Element {
  const { form, errors, update } = state
  return (
    <LeadField
      id="current_investment"
      label="Current SEO / content investment"
      error={errors.current_investment}
    >
      <textarea
        id="current_investment"
        value={form.current_investment}
        onChange={e => update('current_investment', e.target.value)}
        rows={3}
        maxLength={LEAD_LIMITS.investment}
        placeholder="Roughly what you invest today, agencies/tools you use, etc."
        className={LEAD_FIELD_CLASS}
        {...errorProps('current_investment', errors.current_investment)}
      />
    </LeadField>
  )
}

function EnginePicker({ state }: SectionProps): JSX.Element {
  return (
    <div className="space-y-2">
      <Label>AI engines you want to track</Label>
      <div className="flex flex-wrap gap-2">
        {AI_ENGINES.map(eng => {
          const active = state.engines.includes(eng.value)
          return (
            <button
              key={eng.value}
              type="button"
              onClick={() => state.toggleEngine(eng.value)}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                active
                  ? 'border-primary bg-primary/10 text-primary-ink'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {eng.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EnterpriseLeadForm({ state }: SectionProps): JSX.Element {
  return (
    <form onSubmit={state.handleSubmit} noValidate className="relative space-y-6">
      <HoneypotField />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <BrandFields state={state} />
        <ContactFields state={state} />
        <CountFields state={state} />
        <PlanFields state={state} />
      </div>
      <InvestmentField state={state} />
      <EnginePicker state={state} />
      {state.error ? (
        <p className="border-destructive/25 bg-destructive/5 text-destructive rounded-none border px-4 py-3 text-sm">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" disabled={state.submitting} className="w-full rounded-none py-6">
        {state.submitting ? <SignalorLoader size="sm" /> : 'Send to sales'}
      </Button>
    </form>
  )
}
