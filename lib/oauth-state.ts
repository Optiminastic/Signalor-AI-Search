/**
 * Read the identity out of a Google OAuth `state` parameter.
 *
 * The backend signs `state` as `{"data": {"org_id", "email"}, "sig"}` and echoes
 * it through Google unchanged. The frontend only needs to *read* `data.email` to
 * point the property picker at the same org the tokens were stored for — the HMAC
 * is verified server-side, so we never trust this for authorization, only to keep
 * the multi-step flow consistent with itself.
 */
/** The signed payload inside `state`, or null when it is not the shape we expect. */
function stateData(state: string | null): Record<string, unknown> | null {
  if (!state) return null
  try {
    const parsed: unknown = JSON.parse(state)
    if (!parsed || typeof parsed !== 'object' || !('data' in parsed)) return null
    const data = (parsed as { data?: unknown }).data
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : null
  } catch {
    // Malformed state: the exchange will fail server-side anyway.
    return null
  }
}

export function emailFromState(state: string | null): string | undefined {
  const email = stateData(state)?.email
  return typeof email === 'string' ? email : undefined
}

/** The brand the OAuth flow was started for, read the same way as the email. */
export function orgIdFromState(state: string | null): number | undefined {
  const orgId = stateData(state)?.org_id
  return typeof orgId === 'number' && Number.isInteger(orgId) && orgId > 0 ? orgId : undefined
}
