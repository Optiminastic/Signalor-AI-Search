'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useForm, type FieldErrors, type UseFormReturn } from 'react-hook-form'

import {
  GrowthLeadError,
  growthLeadSchema,
  submitGrowthLead,
  type GrowthLeadField,
  type GrowthLeadInput,
  type GrowthLeadPayload,
} from '@/features/site/lib/api/growth-lead'
import { reportLeadConversion } from '@/features/site/lib/google-ads'
import { trackGtmEvent } from '@/features/site/lib/gtm-event'
import { trackRedditEvent } from '@/features/site/lib/reddit-pixel'
import { MIN_FILL_MS } from '@/features/site/lib/lead-checks'
import { trackXConversion } from '@/features/site/lib/x-pixel'

/** Shared `form_id` so GTM/GA can filter every event of this form. */
const FORM_ID = 'growth_lead'

const LEAD_FORM_EVENTS = {
  start: 'lead_form_start',
  submitClick: 'lead_form_submit_click',
  validationError: 'lead_form_validation_error',
  submitError: 'lead_form_submit_error',
  success: 'generate_lead',
} as const

const DEFAULT_VALUES: Partial<GrowthLeadInput> = {
  full_name: '',
  email: '',
  company_name: '',
  website: '',
  goals: '',
}

const TOO_FAST_ERROR = 'Please take a moment to check your details, then send again.'
/** Name of the hidden honeypot input rendered by `HoneypotField`. */
const HONEYPOT_NAME = 'company_url'

type GrowthLeadForm = UseFormReturn<GrowthLeadInput, unknown, GrowthLeadPayload>

interface UseGrowthLeadForm {
  form: GrowthLeadForm
  formRef: RefObject<HTMLFormElement | null>
  formError: string
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>
  onFirstInteraction: () => void
  onSubmitClick: () => void
}

function toError(err: unknown): GrowthLeadError {
  return err instanceof GrowthLeadError
    ? err
    : new GrowthLeadError('Something went wrong. Please try again.')
}

function trackInvalid(errors: FieldErrors<GrowthLeadInput>): void {
  trackGtmEvent(LEAD_FORM_EVENTS.validationError, {
    form_id: FORM_ID,
    error_fields: Object.keys(errors).join(','),
  })
}

/** Fires `lead_form_start` once, on the first focus inside the form. */
function useStartTracking(): () => void {
  const started = useRef(false)
  return useCallback(() => {
    if (started.current) return
    started.current = true
    trackGtmEvent(LEAD_FORM_EVENTS.start, { form_id: FORM_ID })
  }, [])
}

/** Milliseconds since the form mounted; the backend drops faster submissions. */
function useElapsedMs(): () => number {
  const openedAt = useRef(0)
  useEffect(() => {
    openedAt.current = Date.now()
  }, [])
  return useCallback(() => Date.now() - openedAt.current, [])
}

function readHoneypot(formEl: HTMLFormElement | null): string {
  if (!formEl) return ''
  const value = new FormData(formEl).get(HONEYPOT_NAME)
  return typeof value === 'string' ? value : ''
}

function applyServerErrors(form: GrowthLeadForm, error: GrowthLeadError): void {
  for (const [field, message] of Object.entries(error.fieldErrors)) {
    form.setError(field as GrowthLeadField, { type: 'server', message })
  }
}

function trackSubmitClick(): void {
  trackGtmEvent(LEAD_FORM_EVENTS.submitClick, { form_id: FORM_ID })
}

/**
 * Form state + submission. Funnel events (start, submit click, validation
 * error, server error, success) go to GTM/GA via `trackGtmEvent`, never with
 * personal data. Duplicate submits are prevented by `isSubmitting`:
 * the form disables its fieldset and submit button for the whole request, and
 * React flushes that before the next click is dispatched.
 */
export function useGrowthLeadForm(onSuccess: () => void): UseGrowthLeadForm {
  const form = useForm<GrowthLeadInput, unknown, GrowthLeadPayload>({
    resolver: zodResolver(growthLeadSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  })
  const [formError, setFormError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const elapsedMs = useElapsedMs()
  const onFirstInteraction = useStartTracking()

  const onSubmit = form.handleSubmit(async values => {
    setFormError('')
    const elapsed = elapsedMs()
    if (elapsed < MIN_FILL_MS) return setFormError(TOO_FAST_ERROR)
    try {
      await submitGrowthLead(values, {
        honeypot: readHoneypot(formRef.current),
        elapsedMs: elapsed,
      })
      trackGtmEvent(LEAD_FORM_EVENTS.success, { form_id: FORM_ID, service: values.service })
      reportLeadConversion()
      trackRedditEvent('Lead')
      trackXConversion('lead')
      onSuccess()
    } catch (err) {
      const error = toError(err)
      applyServerErrors(form, error)
      trackGtmEvent(LEAD_FORM_EVENTS.submitError, { form_id: FORM_ID })
      setFormError(error.message)
    }
  }, trackInvalid)

  return { form, formRef, formError, onSubmit, onFirstInteraction, onSubmitClick: trackSubmitClick }
}
