const GEO_LOOKUP_URL = 'https://ipapi.co/json/'
const GEO_TIMEOUT_MS = 3500

/**
 * The visitor's country code from their IP address, or null if the lookup fails or times out.
 * It only picks which prices to show first, so a failure is never an error for the page.
 */
export async function fetchCountryCode(): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), GEO_TIMEOUT_MS)
  try {
    const response = await fetch(GEO_LOOKUP_URL, { signal: controller.signal })
    const data: unknown = await response.json()
    const code = (data as { country_code?: unknown }).country_code
    return typeof code === 'string' && code ? code.toUpperCase() : null
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
