import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { StaffSignInForm } from '@/components/auth/staff-sign-in-form'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Staff sign in',
  description: 'Sign in with a Signalor staff account.',
  path: '/staff-sign-in',
  noindex: true,
})

export default function StaffSignInPage(): JSX.Element {
  return (
    <AuthShell>
      <StaffSignInForm />
    </AuthShell>
  )
}
