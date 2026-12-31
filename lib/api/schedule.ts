import { z } from 'zod'

import { apiGet, apiPost } from './client'
import { authHeaders } from './organizations'

/** The recurring re-analysis frequencies the backend accepts. */
const SCHEDULE_FREQUENCIES = ['weekly', 'four_weeks', 'quarterly', 'monthly'] as const
export type ScheduleFrequency = (typeof SCHEDULE_FREQUENCIES)[number]

/** A frequency from the backend, or weekly for one this page does not know. */
export function scheduleFrequencyFrom(value: string): ScheduleFrequency {
  return SCHEDULE_FREQUENCIES.find(known => known === value) ?? 'weekly'
}

const scheduleSchema = z.object({
  frequency: z.string(),
  is_active: z.boolean(),
  next_run_at: z.string().nullable().optional(),
})

export interface BrandSchedule {
  frequency: ScheduleFrequency
  isActive: boolean
  nextRunAt: string | null
}

function toSchedule(raw: z.infer<typeof scheduleSchema>): BrandSchedule {
  return {
    frequency: scheduleFrequencyFrom(raw.frequency),
    isActive: raw.is_active,
    nextRunAt: raw.next_run_at ?? null,
  }
}

/**
 * GET /api/analyzer/schedule/?org_id= → the brand's recurring analysis, or null when it has none.
 * Sends the signed-in email too: the endpoint still falls back to it where tokens aren't verified.
 */
export async function getSchedule(orgId: number, email: string): Promise<BrandSchedule | null> {
  const data = await apiGet<unknown>('/api/analyzer/schedule/', {
    params: { org_id: String(orgId), email: email.toLowerCase().trim() },
    headers: await authHeaders(),
  })
  return data ? toSchedule(scheduleSchema.parse(data)) : null
}

export interface SaveScheduleInput {
  orgId: number
  email: string
  url: string
  brandName: string
  frequency: ScheduleFrequency
  isActive: boolean
}

/** POST /api/analyzer/schedule/ → set how often the brand is re-analysed, or pause it. */
export async function saveSchedule(input: SaveScheduleInput): Promise<BrandSchedule> {
  const data = await apiPost<unknown>(
    '/api/analyzer/schedule/',
    {
      org_id: input.orgId,
      email: input.email.toLowerCase().trim(),
      url: input.url,
      brand_name: input.brandName,
      frequency: input.frequency,
      is_active: input.isActive,
    },
    { headers: await authHeaders() },
  )
  return toSchedule(scheduleSchema.parse(data))
}
