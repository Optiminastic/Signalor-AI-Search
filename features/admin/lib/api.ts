import 'server-only'

import { redirect } from 'next/navigation'

import { getSessionToken } from './session'

const BASE = (process.env.ADMIN_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message)
  }
}

type Query = Record<string, string | number | undefined>

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${BASE}/api/admin${path}`)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
  }
  return url.toString()
}

async function parseError(res: Response): Promise<ApiError> {
  let detail = `Request failed (${res.status})`
  let code = 'error'
  try {
    const body = (await res.json()) as { detail?: string; code?: string }
    detail = body.detail ?? detail
    code = body.code ?? code
  } catch {
    // Non-JSON error body: keep the generic message.
  }
  return new ApiError(detail, res.status, code)
}

/** Authenticated call to the console API. Runs on the server only; the token
 *  never reaches browser JavaScript. A 401 sends the user back to sign in. */
export async function api<T>(
  path: string,
  init?: { method?: string; body?: unknown; query?: Query },
): Promise<T> {
  const token = await getSessionToken()
  if (!token) redirect('/login')
  const res = await fetch(buildUrl(path, init?.query), {
    method: init?.method ?? 'GET',
    headers: {
      Authorization: `AdminToken ${token}`,
      ...(init?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: 'no-store',
  })
  if (res.status === 401) redirect('/login?expired=1')
  if (!res.ok) throw await parseError(res)
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}

/** Authenticated multipart upload (a file plus fields). Server only, like ``api``. */
export async function apiUpload<T>(path: string, form: FormData): Promise<T> {
  const token = await getSessionToken()
  if (!token) redirect('/login')
  const res = await fetch(buildUrl(path), {
    method: 'POST',
    headers: { Authorization: `AdminToken ${token}` },
    body: form,
    cache: 'no-store',
  })
  if (res.status === 401) redirect('/login?expired=1')
  if (!res.ok) throw await parseError(res)
  return (await res.json()) as T
}

/** Unauthenticated calls: sign-in and accepting an invite. */
export async function publicPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(buildUrl(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
  if (!res.ok) throw await parseError(res)
  return (await res.json()) as T
}

export async function publicGet<T>(path: string): Promise<T> {
  const res = await fetch(buildUrl(path), { cache: 'no-store' })
  if (!res.ok) throw await parseError(res)
  return (await res.json()) as T
}
