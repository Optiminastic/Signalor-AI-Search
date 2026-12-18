const HAS_SCHEME = /^https?:\/\//i

/** `signalor.ai` -> `https://signalor.ai`; an address that already has a scheme is left alone. */
export function ensureUrlScheme(url: string): string {
  const value = url.trim()
  if (!value || HAS_SCHEME.test(value)) return value
  return `https://${value}`
}
