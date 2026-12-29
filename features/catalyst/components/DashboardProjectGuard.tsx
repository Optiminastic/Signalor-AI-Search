'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Suspense, useEffect, type ReactNode } from 'react'

import { PageLoading } from '@/features/catalyst/components/PageLoading'
import { VercelSpinner } from '@/features/catalyst/components/VercelSpinner'
import { guardTarget, isDemoAccount } from '@/features/catalyst/dashboard-guard-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { usePlatformBrands } from '@/hooks/usePlatformViewer'
import { useSession } from '@/lib/auth-client'

/** What shows until we know the brand: the page's own outline. */
function Waiting({ pathname }: { pathname: string }): JSX.Element {
  return (
    <Suspense fallback={<GuardSpinner />}>
      <PageLoading pathname={pathname} />
    </Suspense>
  )
}

function GuardSpinner(): JSX.Element {
  return (
    <div className="grid min-h-svh place-items-center bg-[var(--cat-canvas)]">
      <VercelSpinner size={22} />
    </div>
  )
}

/**
 * Keeps the dashboard behind a real, analyzed project. The dashboard is only
 * meaningful once a brand exists AND its first analysis has run, so both of
 * these send the user back to onboarding (see dashboard-guard-model.ts):
 *
 *  - No project at all (never started onboarding).
 *  - A project exists but has never launched an analysis (abandoned the wizard
 *    after the URL step, which is what creates the org). Without this, that user
 *    lands on a permanently empty dashboard. Re-entering onboarding is safe: the
 *    backend dedupes the org on a 409, so no duplicate brand is created.
 *
 * A pending or failed run still counts as launched — the dashboard shows their
 * progress. Only redirects on a *confirmed* empty fetch, so a transient backend
 * error never bounces a real user out. The demo account skips the second rule.
 */
interface DashboardProjectGuardProps {
  children: ReactNode
  /** The demo sign-in email (lib/demo-login.ts), lowercase; undefined when demo login is off. */
  demoEmail?: string
}

export function DashboardProjectGuard({
  children,
  demoEmail,
}: DashboardProjectGuardProps): JSX.Element {
  const router = useRouter()
  const pathname = usePathname()
  const { isPending } = useSession()
  const project = useActiveProject()
  const platform = usePlatformBrands()
  const isDemo = isDemoAccount(project.email ?? '', demoEmail)
  const target = guardTarget({
    project,
    isViewer: platform.data?.viewer ?? false,
    isDemo,
    pathname,
  })

  useEffect(() => {
    if (target) router.replace(target)
  }, [target, router])

  // Middleware guards auth; if we somehow have no email, defer to the page.
  if (!project.email) return isPending ? <Waiting pathname={pathname} /> : <>{children}</>
  // Hold the dashboard back until we know a launched project exists (or redirect),
  // and until we know whether this is a staff account (so staff never bounce).
  if (target) return <GuardSpinner />
  if (project.isLoading || platform.isLoading) return <Waiting pathname={pathname} />
  return <>{children}</>
}
