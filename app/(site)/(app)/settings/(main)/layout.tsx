import { headers } from 'next/headers'
import type { ReactNode } from 'react'

import { ProfileTopBar } from '@/components/profile/profile-top-bar'
import { CatalystThemeProvider } from '@/features/catalyst/components/CatalystThemeProvider'
import { SettingsNav } from '@/features/catalyst/components/settings/SettingsNav'
import { auth } from '@/lib/auth'

/** Settings frame: the account top bar, the section menu, and the open section. */
export default async function SettingsLayout({
  children,
}: {
  children: ReactNode
}): Promise<JSX.Element> {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null)
  return (
    <CatalystThemeProvider>
      <main className="min-h-svh bg-[var(--cat-canvas)] font-sans">
        <ProfileTopBar />
        <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-6 px-5 py-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          <SettingsNav email={session?.user?.email} />
          <div className="min-w-0">{children}</div>
        </div>
      </main>
    </CatalystThemeProvider>
  )
}
