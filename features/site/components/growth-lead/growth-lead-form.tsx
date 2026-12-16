'use client'

import {
  GoalsTextarea,
  ServiceSelect,
  TEXT_FIELDS,
  TextInput,
} from '@/features/site/components/growth-lead/growth-lead-inputs'
import { useGrowthLeadForm } from '@/features/site/components/growth-lead/use-growth-lead-form'
import { HoneypotField } from '@/features/site/components/contact-sales/enterprise-lead-fields'
import { ArrowRight } from '@/features/site/components/icons'
import { SignalorLoader } from '@/features/site/components/ui/signalor-loader'

interface SubmitRowProps {
  submitting: boolean
  formError: string
  onSubmitClick: () => void
}

function SubmitRow({ submitting, formError, onSubmitClick }: SubmitRowProps): JSX.Element {
  return (
    <>
      {formError ? (
        <p
          role="alert"
          className="border-destructive/25 bg-destructive/5 text-destructive rounded-lg border px-4 py-3 text-[13px]"
        >
          {formError}
        </p>
      ) : null}
      <div className="space-y-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          onClick={onSubmitClick}
          className="from-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r to-[#b91c1c] text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(224,74,61,0.6)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? (
            <SignalorLoader size="sm" />
          ) : (
            <>
              Submit Enquiry
              <ArrowRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
        <p className="text-muted-foreground text-center text-[13px]">
          We&apos;ll get in touch with you shortly.
        </p>
      </div>
    </>
  )
}

interface GrowthLeadFormProps {
  onSuccess: () => void
}

export function GrowthLeadForm({ onSuccess }: GrowthLeadFormProps): JSX.Element {
  const { form, formRef, formError, onSubmit, onFirstInteraction, onSubmitClick } =
    useGrowthLeadForm(onSuccess)
  const { register, formState } = form
  const { errors, isSubmitting } = formState

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onFocus={onFirstInteraction}
      noValidate
      className="relative space-y-4"
      aria-busy={isSubmitting}
    >
      <HoneypotField />
      <fieldset disabled={isSubmitting} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {TEXT_FIELDS.map(config => (
          <TextInput
            key={config.name}
            config={config}
            registration={register(config.name)}
            error={errors[config.name]?.message}
          />
        ))}
        <div className="sm:col-span-2">
          <ServiceSelect control={form.control} error={errors.service?.message} />
        </div>
        <div className="sm:col-span-2">
          <GoalsTextarea registration={register('goals')} error={errors.goals?.message} />
        </div>
      </fieldset>
      <SubmitRow submitting={isSubmitting} formError={formError} onSubmitClick={onSubmitClick} />
    </form>
  )
}
