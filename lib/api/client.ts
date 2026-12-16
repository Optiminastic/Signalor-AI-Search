import { getAuthToken } from '@/lib/auth-token'
import { config } from '@/lib/config'
import { asOwner, getViewAsOwner, VIEW_AS_HEADER } from '@/lib/view-as'

/** Error thrown for any non-2xx response from the backend, with the parsed message. */
export class ApiError extends Error {
  status: number
  /** The parsed JSON error body, when the response had one (else undefined). */
  data?: unknown

  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

interface RequestOptions {
  params?: Record<string, string | undefined>
  headers?: Record<string, string>
  signal?: AbortSignal
  /** Send as the signed-in user even while viewing a customer (the all-brands list). */
  ownAccount?: boolean
}

interface RequestConfig extends RequestOptions {
  body?: unknown
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const url = new URL(path, config.apiBaseUrl)
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, value)
    }
  }
  return url.toString()
}

/** First non-empty string among an object's values (handles DRF `{ field: ["msg"] }`). */
function firstStringValue(obj: Record<string, unknown>): string | null {
  for (const value of Object.values(obj)) {
    if (typeof value === 'string' && value.trim()) return value
    if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) return value[0]
  }
  return null
}

/** Pull a human-readable message out of a DRF-style JSON error body. */
function messageFromBody(data: unknown): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const obj = data as Record<string, unknown>
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error
  if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail
  return firstStringValue(obj)
}

/** Parse the error response once, returning both a human message and the raw body. */
async function parseError(res: Response): Promise<{ message: string; body: unknown }> {
  const fallback = res.statusText || 'Request failed. Please try again.'
  try {
    const body = await res.json()
    return { message: messageFromBody(body) ?? fallback, body }
  } catch {
    return { message: fallback, body: undefined }
  }
}

/**
 * Send the signed-in user's login token on every call, so actions the backend
 * only allows for a confirmed login (adding a comparison domain, for example)
 * work. Without it they were refused as "not signed in" and the page sent the
 * user to sign in again and again.
 *
 * While a platform viewer is viewing a customer, also send the view-as header
 * and the customer's email. The backend enforces read-only.
 */
async function withViewAs(cfg: RequestConfig): Promise<RequestConfig> {
  const owner = cfg.ownAccount ? null : getViewAsOwner()
  const token = await getAuthToken()
  const headers: Record<string, string> = { ...cfg.headers }
  if (token) headers.Authorization = `Bearer ${token}`
  if (!owner) return { ...cfg, headers }
  headers[VIEW_AS_HEADER] = owner
  return { ...asOwner(cfg, owner), headers }
}

async function request<T>(method: string, path: string, rawCfg: RequestConfig = {}): Promise<T> {
  const { params, headers, signal, body } = await withViewAs(rawCfg)
  let res: Response
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers: { 'Content-Type': 'application/json', ...headers },
      // Send better-auth session cookies to the backend when same-site.
      credentials: 'include',
      body: body !== undefined && body !== null ? JSON.stringify(body) : undefined,
      // Fail fast (esp. for server-side fetches to an unreachable backend).
      signal: signal ?? AbortSignal.timeout(10_000),
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please try again.', 0)
  }
  if (!res.ok) {
    const { message, body } = await parseError(res)
    throw new ApiError(message, res.status, body)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

export function apiGet<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  return request<T>('GET', path, opts)
}

export function apiPost<T>(path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  return request<T>('POST', path, { ...opts, body })
}

export function apiPatch<T>(path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  return request<T>('PATCH', path, { ...opts, body })
}

export function apiDelete<T>(path: string, body?: unknown, opts: RequestOptions = {}): Promise<T> {
  return request<T>('DELETE', path, { ...opts, body })
}
