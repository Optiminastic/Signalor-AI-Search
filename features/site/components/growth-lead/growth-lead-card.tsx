'use client'

import { useRouter } from 'next/navigation'

import { GrowthLeadForm } from '@/features/site/components/growth-lead/growth-lead-form'

/** The contact form; the thank-you page opens once the backend has saved the lead. */
export function GrowthLeadCard(): JSX.Element {
  const router = useRouter()
  return (
    <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.18)] sm:px-8 sm:py-7">
      <GrowthLeadForm onSuccess={() => router.push('/thank-you')} />
    </div>
  )
}
