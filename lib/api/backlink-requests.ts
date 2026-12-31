import { z } from 'zod'

import { apiDelete, apiPost } from './client'

/** Request backlink: ask us to get the brand onto a cited site we don't sell yet. Free. */

export const requestStatusSchema = z.enum(['new', 'working', 'declined'])
export type RequestStatus = z.infer<typeof requestStatusSchema>

/** Requests per calendar month. */
export const requestAllowanceSchema = z.object({ limit: z.number(), used: z.number() })
export type RequestAllowance = z.infer<typeof requestAllowanceSchema>

const changeSchema = z.object({
  domain: z.string(),
  request: requestStatusSchema.nullable(),
  requests: requestAllowanceSchema,
})
export type RequestChange = z.infer<typeof changeSchema>

function base(slug: string): string {
  return `/api/analyzer/runs/s/${encodeURIComponent(slug)}/backlinks/requests/`
}

export async function requestBacklink(slug: string, domain: string): Promise<RequestChange> {
  return changeSchema.parse(await apiPost<unknown>(base(slug), { domain }))
}

export async function cancelBacklinkRequest(slug: string, domain: string): Promise<RequestChange> {
  return changeSchema.parse(await apiDelete<unknown>(`${base(slug)}${encodeURIComponent(domain)}/`))
}
