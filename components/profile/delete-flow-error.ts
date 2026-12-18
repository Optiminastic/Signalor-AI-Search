import { ApiError } from '@/lib/api/client'

/** The backend's own reason for a refused delete or code request, else `fallback`. */
export function deleteFlowErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof ApiError)) return fallback
  const body = err.data as { detail?: unknown; error?: unknown } | null
  for (const reason of [body?.detail, body?.error]) {
    if (typeof reason === 'string' && reason) return reason
  }
  return err.message || fallback
}
