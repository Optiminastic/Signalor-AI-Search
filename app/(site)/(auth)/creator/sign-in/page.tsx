import { Suspense } from 'react'

import { MarketingShell } from '@/features/landing/components/MarketingShell'

import { CreatorAuthCard } from '@/features/site/components/creator/creator-auth-card'

export const metadata = {
  title: 'Sign in — signalor.ai Creators',
  description: 'Sign in to your signalor.ai creators-program account.',
  robots: { index: false, follow: false },
}

export default function CreatorSignInPage() {
  return (
    <MarketingShell>
      <section className="px-6 py-16 sm:py-20 lg:px-12">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-md rounded-2xl border border-black/8 bg-white p-8" />
          }
        >
          <CreatorAuthCard mode="sign-in" />
        </Suspense>
      </section>
    </MarketingShell>
  )
}
