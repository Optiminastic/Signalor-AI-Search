import type { Metadata } from 'next'

import { AuthPicturePanel } from '@/components/auth/auth-picture-panel'
import { AuthShell } from '@/components/auth/auth-shell'
import { Suspense } from 'react'

import { OnboardingFlow } from '@/components/auth/onboarding-flow'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Sign up',
  description: 'Sign in or create your Signalor.ai account.',
  path: '/sign-up',
  noindex: true,
})

export default function SignUpPage(): JSX.Element {
  return (
    <AuthShell rightPanel={<AuthPicturePanel mode="sign-up" />}>
      {/* The form reads ?callbackUrl, which needs a Suspense boundary. */}
      <Suspense>
        <OnboardingFlow mode="sign-up" />
      </Suspense>
    </AuthShell>
  )
}
