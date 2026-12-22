'use client'

import { useState } from 'react'

import { GrowthLeadForm } from '@/features/site/components/growth-lead/growth-lead-form'
import { GrowthLeadSuccess } from '@/features/site/components/growth-lead/growth-lead-success'

/** Swaps the form for the thank-you state once the backend has saved the lead. */
export function GrowthLeadCard(): JSX.Element {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.18)] sm:px-8 sm:py-7">
      {submitted ? <GrowthLeadSuccess /> : <GrowthLeadForm onSuccess={() => setSubmitted(true)} />}
    </div>
  )
}
