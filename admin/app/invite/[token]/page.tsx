import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { AcceptInviteForm } from '@/components/AcceptInviteForm'
import { AuthShell } from '@/components/AuthShell'
import { ApiError, publicGet } from '@/lib/api'
import { fmtDate } from '@/lib/format'
import type { InviteLookup } from '@/lib/types'

export const metadata: Metadata = { title: 'Accept invite', referrer: 'no-referrer' }
export const dynamic = 'force-dynamic'

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }): Promise<ReactNode> {
  const { token } = await params
  let invite: InviteLookup | null = null
  let problem = ''
  try {
    invite = await publicGet<InviteLookup>(`/auth/invite/${encodeURIComponent(token)}/`)
  } catch (err) {
    problem = err instanceof ApiError
      ? err.status === 429 ? 'Too many attempts. Wait a minute and reload.' : err.message
      : 'Could not reach the Signalor backend.'
  }
  const role = invite?.role === 'admin' ? 'an admin' : 'staff'
  return (
    <AuthShell
      eyebrow="You're invited"
      title="Join the admin console"
      intro={invite ? <>You&apos;ve been invited as {role}. Set up your account to get started. The link works once.</> : 'Invite links work once and expire after a few days.'}
    >
      {invite ? (
        <>
          <h2 className="display text-[28px] text-ink">{invite.returning_username ? 'Restore your access' : 'Create your account'}</h2>
          <p className="mt-1.5 mb-6 text-[14px] text-ink-2">This invite expires on {fmtDate(invite.expires_at)}.</p>
          <AcceptInviteForm token={token} email={invite.email} suggested={invite.email.split('@')[0].replace(/[^\w.@+-]/g, '')} returningUsername={invite.returning_username} />
        </>
      ) : (
        <>
          <h2 className="display text-[28px] text-ink">This link can&apos;t be used</h2>
          <p role="alert" className="mt-3 rounded-[14px] bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">{problem}</p>
          <Link href="/login" className="btn mt-6 w-full justify-center">Go to sign in</Link>
        </>
      )}
    </AuthShell>
  )
}
