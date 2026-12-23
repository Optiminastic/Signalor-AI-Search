/**
 * Subdomains that serve one marketing landing page at their root path.
 * Each host maps to the internal route that renders it.
 */
const LANDING_HOST_ROUTES: Readonly<Record<string, string>> = {
  'get.signalor.ai': '/get',
  'try.signalor.ai': '/try',
  'use.signalor.ai': '/use',
  'get.localhost': '/get',
  'try.localhost': '/try',
  'use.localhost': '/use',
}

/** The internal route a landing subdomain serves, or null for any other host (port ignored). */
export function landingRouteForHost(hostHeader: string | null): string | null {
  if (!hostHeader) return null
  const host = hostHeader.split(':')[0]?.toLowerCase() ?? ''
  return LANDING_HOST_ROUTES[host] ?? null
}

/** True when the request host is one of the landing subdomains. */
export function isLandingHost(hostHeader: string | null): boolean {
  return landingRouteForHost(hostHeader) !== null
}
