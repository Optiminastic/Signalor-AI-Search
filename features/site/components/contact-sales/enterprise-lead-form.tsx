'use client'

import { ArrowRight, Check } from '@/features/site/components/icons'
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
        rows={1}
        maxLength={LEAD_LIMITS.investment}
        placeholder="Roughly what you invest today: agencies/tools you use, etc."
        className={cn(LEAD_FIELD_CLASS, 'min-h-[64px] resize-y py-2.5 md:min-h-[44px]')}
        {...errorProps('current_investment', errors.current_investment)}
      />
    </LeadField>
  )
}

function EngineChip({
  label,
  active,
  onToggle,
}: {
  label: string
  active: boolean
  onToggle: () => void
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        'inline-flex h-8 items-center gap-2 rounded-lg border bg-white pr-2.5 pl-2 text-[12.5px] font-medium whitespace-nowrap transition-colors',
        active
          ? 'border-primary/40 bg-primary/5 text-foreground'
          : 'text-foreground/80 hover:text-foreground border-black/10 hover:border-black/20',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'grid h-4 w-4 place-content-center rounded-[4px] border transition-colors',
          active ? 'border-primary bg-primary text-white' : 'border-black/20 bg-white',
        )}
      >
        {active ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
      </span>
      {label}
    </button>
  )
}

function EnginePicker({ state }: SectionProps): JSX.Element {
  return (
    <fieldset className="min-w-0">
      <legend className="text-foreground mb-1.5 text-[13.5px] font-medium">
        AI engines you want to track
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {AI_ENGINES.map(eng => (
          <EngineChip
            key={eng.value}
            label={eng.label}
            active={state.engines.includes(eng.value)}
            onToggle={() => state.toggleEngine(eng.value)}
          />
        ))}
      </div>
    </fieldset>
  )
}

function SubmitButton({ submitting }: { submitting: boolean }): JSX.Element {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="from-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r to-[#b91c1c] text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(224,74,61,0.6)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
    >
      {submitting ? (
        <SignalorLoader size="sm" />
      ) : (
        <>
          Send to sales
          <ArrowRight className="h-4 w-4" aria-hidden />
        </>
      )}
    </button>
  )
}

export function EnterpriseLeadForm({ state }: SectionProps): JSX.Element {
  return (
    <form onSubmit={state.handleSubmit} noValidate className="relative space-y-3.5">
      <HoneypotField />
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 md:grid-cols-6 md:[&>*]:col-span-2 md:[&>*:nth-last-child(-n+2)]:col-span-3">
        <BrandFields state={state} />
        <ContactFields state={state} />
        <CountFields state={state} />
        <PlanFields state={state} />
      </div>
      <InvestmentField state={state} />
      <EnginePicker state={state} />
      {state.error ? (
        <p className="border-destructive/25 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-sm">
          {state.error}
        </p>
      ) : null}
      <SubmitButton submitting={state.submitting} />
    </form>
  )
}
