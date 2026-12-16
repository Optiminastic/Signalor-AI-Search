'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'

import { VercelSpinner } from '@/features/catalyst/components/VercelSpinner'
import { useActiveProject, type ActiveProject } from '@/hooks/useActiveProject'
import { usePlatformBrands } from '@/hooks/usePlatformViewer'
import { useSession } from '@/lib/auth-client'
import { routes } from '@/lib/routes'

function GuardSpinner(): JSX.Element {
  return (
    <div className="grid min-h-svh place-items-center bg-[var(--cat-canvas)]">
      <VercelSpinner size={22} />
    </div>
  )
}

/**
 * Confirmed-empty onboarding gate: no project at all, or a *lone* project that
 * has never launched an analysis (zero runs). Only true once the relevant fetch
 * has resolved, so a transient error never redirects a real user.
 */
function needsOnboarding(p: ActiveProject): boolean {
  if (!p.email) return false
  const noProject = p.orgsResolved && p.projects.length === 0
  // The "abandoned the wizard" heuristic only holds for a single-brand user.
  // A user with several brands must NEVER be bounced to onboarding just because
  // the *active* one has no runs yet — they'd loop back here after each analysis
  // whenever the active org resolves to a freshly-created (still-empty) brand.
  const loneUnlaunched =
    p.orgsResolved &&
    p.projects.length === 1 &&
    Boolean(p.activeOrg) &&
    p.runsResolved &&
    p.run === undefined
  return noProject || loneUnlaunched
}

/**
 * Keeps the dashboard behind a real, analyzed project. The dashboard is only
 * meaningful once a brand exists AND its first analysis has run, so both of
 * these send the user back to onboarding:
 *
 *  - No project at all (never started onboarding).
 *  - A project exists but has never launched an analysis (abandoned the wizard
 *    after the URL step, which is what creates the org). Without this, that user
 *    lands on a permanently empty dashboard. Re-entering onboarding is safe: the
 *    backend dedupes the org on a 409, so no duplicate brand is created.
 *
 * A pending or failed run still counts as launched — the dashboard shows their
 * progress. Only redirects on a *confirmed* empty fetch, so a transient backend
 * error never bounces a real user out.
 */
/**
 * Where to send the user, or null to stay. Signalor staff (platform viewers) own
 * no brands of their own, so instead of onboarding they go to the customer list,
 * and are left alone once there.
 */
function guardTarget(p: ActiveProject, isViewer: boolean, pathname: string): string | null {
  // The customer list explains itself to anyone who isn't staff, and shows its own
  // error if the staff check fails, so it never sends anyone to brand setup.
  if (pathname.startsWith(routes.customers) || !needsOnboarding(p)) return null
  return isViewer ? routes.customers : routes.onboarding
}

export function DashboardProjectGuard({ children }: { children: ReactNode }): JSX.Element {
  const router = useRouter()
  const pathname = usePathname()
  const { isPending } = useSession()
  const project = useActiveProject()
  const platform = usePlatformBrands()
  const target = guardTarget(project, platform.data?.viewer ?? false, pathname)

  useEffect(() => {
    if (target) router.replace(target)
  }, [target, router])

  // Middleware guards auth; if we somehow have no email, defer to the page.
  if (!project.email) return isPending ? <GuardSpinner /> : <>{children}</>
  // Hold the dashboard back until we know a launched project exists (or redirect),
  // and until we know whether this is a staff account (so staff never bounce).
  if (project.isLoading || platform.isLoading || target) return <GuardSpinner />
  return <>{children}</>
}
