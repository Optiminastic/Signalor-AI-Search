import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AuthShell } from '@/features/admin/components/AuthShell'
import { EmailLinkContinue } from '@/features/admin/components/EmailLinkContinue'

export const metadata: Metadata = { title: 'Finish signing in' }

export default async function EmailLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}): Promise<ReactNode> {
  const { token = '' } = await searchParams
  return (
    <AuthShell
      eyebrow="SignalorAI staff"
      title="Admin console"
      intro="Customers, revenue, AI usage and system health in one place. Sign in with your staff account."
    >
      <h2 className="display text-ink text-[28px]">Finish signing in</h2>
      <p className="text-ink-2 mt-1.5 mb-6 text-[14px]">
        You opened the sign-in link from your email. Continue to open the console.
      </p>
      <EmailLinkContinue token={token} />
    </AuthShell>
  )
}
