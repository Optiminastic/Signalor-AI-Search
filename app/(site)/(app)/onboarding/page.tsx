import type { Metadata } from 'next'

import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard'
import { SignUpConversion } from '@/features/site/components/analytics/sign-up-conversion'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Onboarding',
  description: 'Set up your signalor.ai workspace.',
  path: '/onboarding',
  noindex: true,
})

interface OnboardingPageProps {
  searchParams: Promise<{ new?: string }>
}

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps): Promise<JSX.Element> {
  // ?new=brand: an existing user adding another brand from the dashboard.
  const { new: mode } = await searchParams
  return (
    <>
      <OnboardingWizard newBrand={mode === 'brand'} />
      {mode !== 'brand' && <SignUpConversion />}
    </>
  )
}
