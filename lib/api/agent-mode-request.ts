import { z } from 'zod'

import { getViewAsOwner, VIEW_AS_HEADER } from '@/lib/view-as'

/**
 * Same-origin request helper for Agent mode. Calls the signed proxy at
 * `/api/agent-mode/*` (app/api/agent-mode), which forwards to ranking-be's
 * `/api/growth/*`. Every response is validated with the caller's Zod schema.
 */
const AGENT_MODE_BASE = '/api/agent-mode'
const errorSchema = z.object({ detail: z.string(), code: z.string().optional() })

export class AgentModeError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** The backend's machine-readable reason (e.g. `stale`), when it gives one. */
    readonly code: string = '',
  ) {
    super(message)
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  /** JSON body, or a FormData for a file upload (the browser sets its own Content-Type). */
  body?: unknown
}

/** While staff view a customer's account, every Agent call names that customer (read-only). */
function viewAsHeaders(): Record<string, string> {
  const owner = getViewAsOwner()
  return owner ? { [VIEW_AS_HEADER]: owner } : {}
}

function requestInit(method: string, body: unknown): RequestInit {
  const headers = viewAsHeaders()
  if (method === 'GET') return { method, headers }
  if (body instanceof FormData) return { method, headers, body }
  return {
    method,
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }
}

export async function agentModeRequest<T>(
  path: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  options: RequestOptions = {},
): Promise<T> {
  const method = options.method ?? 'GET'
  const response = await fetch(`${AGENT_MODE_BASE}/${path}`, requestInit(method, options.body))
  const data: unknown = await response.json().catch(() => ({}))
  if (!response.ok) {
    const parsed = errorSchema.safeParse(data)
    throw new AgentModeError(
      parsed.success ? parsed.data.detail : 'Request failed.',
      response.status,
      parsed.success ? (parsed.data.code ?? '') : '',
    )
  }
  return schema.parse(data)
}

export function programPath(orgSlug: string, ...rest: string[]): string {
  return ['programs', encodeURIComponent(orgSlug), ...rest].join('/')
}
