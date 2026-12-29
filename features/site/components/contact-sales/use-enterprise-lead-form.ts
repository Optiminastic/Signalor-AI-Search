'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { submitEnterpriseLead } from '@/features/site/lib/api/enterprise'
import {
  MIN_FILL_MS,
  validateLead,
  type LeadErrors,
  type LeadFields,
} from '@/features/site/lib/enterprise-lead-validation'

export type LeadForm = LeadFields & {
  support_level: string
  preferred_currency: string
  team_size: string
}

export type LeadFormKey = keyof LeadForm

const INITIAL_FORM: LeadForm = {
  brand_name: '',
  website: '',
  email: '',
  prompts_required: '',
  brands_count: '',
  current_investment: '',
  support_level: '',
  preferred_currency: 'INR',
  team_size: '',
}

const THANK_YOU_PATH = '/thank-you'
const SUBMIT_ERROR = 'Something went wrong. Please try again, or email hello@signalor.ai.'
const TOO_FAST_ERROR = 'Please take a moment to check your details, then send again.'

export interface EnterpriseLeadFormState {
  form: LeadForm
  engines: string[]
  errors: LeadErrors
  submitting: boolean
  error: string
  update: (key: LeadFormKey, value: string) => void
  toggleEngine: (value: string) => void
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>
}

function toCount(value: string): number | null {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 ? n : null
}

interface PayloadInput {
  form: LeadForm
  engines: string[]
  elapsedMs: number
  honeypot: string
}

function buildPayload({
  form,
  engines,
  elapsedMs,
  honeypot,
}: PayloadInput): Parameters<typeof submitEnterpriseLead>[0] {
  return {
    ...form,
    prompts_required: toCount(form.prompts_required),
    brands_count: toCount(form.brands_count),
    ai_engines: engines,
    company_url: honeypot,
    elapsed_ms: Math.round(elapsedMs),
  }
}

function readHoneypot(formEl: HTMLFormElement): string {
  const value = new FormData(formEl).get('company_url')
  return typeof value === 'string' ? value : ''
}

interface LeadErrorsState {
  errors: LeadErrors
  setErrors: (errors: LeadErrors) => void
  clearError: (key: LeadFormKey) => void
}

function useLeadErrors(): LeadErrorsState {
  const [errors, setErrors] = useState<LeadErrors>({})
  function clearError(key: LeadFormKey): void {
    setErrors(cur => {
      if (!(key in cur)) return cur
      const next = { ...cur }
      delete next[key as keyof LeadErrors]
      return next
    })
  }
  return { errors, setErrors, clearError }
}

/** Milliseconds since the form mounted; the backend drops faster submissions. */
function useElapsedMs(): () => number {
  const openedAt = useRef(0)
  useEffect(() => {
    openedAt.current = Date.now()
  }, [])
  return () => Date.now() - openedAt.current
}

function toggleIn(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter(e => e !== value) : [...list, value]
}

export function useEnterpriseLeadForm(): EnterpriseLeadFormState {
  const [form, setForm] = useState<LeadForm>(INITIAL_FORM)
  const [engines, setEngines] = useState<string[]>([])
  const { errors, setErrors, clearError } = useLeadErrors()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const elapsedMs = useElapsedMs()
  const router = useRouter()

  function update(key: LeadFormKey, value: string): void {
    setForm(f => ({ ...f, [key]: value }))
    clearError(key)
  }

  async function send(honeypot: string): Promise<void> {
    setSubmitting(true)
    setError('')
    try {
      await submitEnterpriseLead(buildPayload({ form, engines, elapsedMs: elapsedMs(), honeypot }))
      // The button stays busy until the thank-you page is there, so nothing is sent twice.
      router.push(THANK_YOU_PATH)
    } catch {
      setError(SUBMIT_ERROR)
      setSubmitting(false)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault()
    if (submitting) return
    const found = validateLead(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    if (elapsedMs() < MIN_FILL_MS) return setError(TOO_FAST_ERROR)
    await send(readHoneypot(e.currentTarget))
  }

  const toggleEngine = (value: string): void => setEngines(cur => toggleIn(cur, value))
  return { form, engines, errors, submitting, error, update, toggleEngine, handleSubmit }
}
