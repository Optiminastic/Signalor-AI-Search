import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { AuthPicturePanel } from '@/components/auth/auth-picture-panel'
import { AuthShell } from '@/components/auth/auth-shell'
import { OnboardingFlow } from '@/components/auth/onboarding-flow'
import { buildMetadata } from '@/features/site/lib/seo'
import { auth } from '@/lib/auth'
import { routes } from '@/lib/routes'

export const metadata: Metadata = buildMetadata({
  title: 'Sign in',
  description: 'Sign in or create your Signalor.ai account.',
  path: '/sign-in',
  noindex: true,
})

/**
 * Validates the session against better-auth on the server, so a visitor who is
 * already signed in is redirected before the form is ever rendered. Validation
 * (not mere cookie presence) keeps expired sessions able to reach the form; see
 * the note in middleware.ts. Any failure reads as signed out.
 */
async function hasActiveSession(): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  return session !== null
}

export default async function SignInPage(): Promise<JSX.Element> {
  if (await hasActiveSession()) redirect(routes.dashboard)

  return (
    <AuthShell rightPanel={<AuthPicturePanel mode="sign-in" />}>
      {/* The form reads ?callbackUrl, which needs a Suspense boundary. */}
      <Suspense>
        <OnboardingFlow mode="sign-in" />
      </Suspense>
    </AuthShell>
  )
}
