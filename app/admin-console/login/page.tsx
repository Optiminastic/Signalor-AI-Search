import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { AuthShell } from '@/features/admin/components/AuthShell'
import { LoginForm } from '@/features/admin/components/LoginForm'
import { getSessionToken } from '@/features/admin/lib/session'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string }>
}): Promise<ReactNode> {
  const { expired } = await searchParams
  if (!expired && (await getSessionToken())) redirect('/')
  return (
    <AuthShell
      eyebrow="SignalorAI staff"
      title="Admin console"
      intro="Customers, revenue, AI usage and system health in one place. Sign in with your staff account."
    >
      <h2 className="display text-ink text-[28px]">Sign in</h2>
      <p className="text-ink-2 mt-1.5 mb-6 text-[14px]">
        Every sign-in is recorded in the audit log.
      </p>
      <LoginForm expired={Boolean(expired)} />
      <p className="border-line-soft text-ink-3 mt-6 border-t pt-4 text-[12px]">
        New to the team? Open the invite link an admin sent you to set up your account.
      </p>
    </AuthShell>
  )
}
