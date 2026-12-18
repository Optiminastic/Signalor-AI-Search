import type { ActiveProject } from '@/hooks/useActiveProject'
import { routes } from '@/lib/routes'

type GuardProject = Pick<
  ActiveProject,
  'email' | 'orgsResolved' | 'projects' | 'activeOrg' | 'runsResolved' | 'run'
>

/** True for the demo sign-in account (lib/demo-login.ts); `demoEmail` is already lowercase. */
export function isDemoAccount(email: string, demoEmail: string | undefined): boolean {
  return Boolean(demoEmail) && email.trim().toLowerCase() === demoEmail
}

/**
 * Confirmed-empty onboarding gate: no project at all, or a *lone* project that
 * has never launched an analysis (zero runs). Only true once the relevant fetch
 * has resolved, so a transient error never redirects a real user.
 *
 * The demo account is exempt from the second case: its one brand is set up by
 * hand and cannot launch an analysis on a free plan, so bouncing it into the
 * wizard would only make a demo or a store reviewer retype a site that already exists.
 */
export function needsOnboarding(p: GuardProject, isDemo: boolean): boolean {
  if (!p.email) return false
  const noProject = p.orgsResolved && p.projects.length === 0
  // The "abandoned the wizard" heuristic only holds for a single-brand user.
  // A user with several brands must NEVER be bounced to onboarding just because
  // the *active* one has no runs yet — they'd loop back here after each analysis
  // whenever the active org resolves to a freshly-created (still-empty) brand.
  const loneUnlaunched =
    !isDemo &&
    p.orgsResolved &&
    p.projects.length === 1 &&
    Boolean(p.activeOrg) &&
    p.runsResolved &&
    p.run === undefined
  return noProject || loneUnlaunched
}

interface GuardTargetOptions {
  project: GuardProject
  isViewer: boolean
  isDemo: boolean
  pathname: string
}

/**
 * Where to send the user, or null to stay. Signalor staff (platform viewers) own
 * no brands of their own, so instead of onboarding they go to the customer list,
 * and are left alone once there.
 */
export function guardTarget({
  project,
  isViewer,
  isDemo,
  pathname,
}: GuardTargetOptions): string | null {
  // The customer list explains itself to anyone who isn't staff, and shows its own
  // error if the staff check fails, so it never sends anyone to brand setup.
  if (pathname.startsWith(routes.customers) || !needsOnboarding(project, isDemo)) return null
  return isViewer ? routes.customers : routes.onboarding
}
