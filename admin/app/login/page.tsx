import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { AuthShell } from '@/components/AuthShell'
import { LoginForm } from '@/components/LoginForm'
import { getSessionToken } from '@/lib/session'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }): Promise<ReactNode> {
  const { expired } = await searchParams
  if (!expired && (await getSessionToken())) redirect('/')
  return (
    <AuthShell eyebrow="SignalorAI staff" title="Admin console" intro="Customers, revenue, AI usage and system health in one place. Sign in with your staff account.">
      <h2 className="display text-[28px] text-ink">Sign in</h2>
      <p className="mt-1.5 mb-6 text-[14px] text-ink-2">Every sign-in is recorded in the audit log.</p>
      <LoginForm expired={Boolean(expired)} />
      <p className="mt-6 border-t border-line-soft pt-4 text-[12px] text-ink-3">
        New to the team? Open the invite link an admin sent you to set up your account.
      </p>
    </AuthShell>
  )
}
