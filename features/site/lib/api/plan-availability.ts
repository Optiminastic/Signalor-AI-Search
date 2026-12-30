import { z } from 'zod'

import type { PlanAvailability } from '@/features/site/components/pricing/plan-sale'

import { apiClient } from './client'

const availabilitySchema = z.object({
  plans: z.record(z.string(), z.array(z.enum(['INR', 'GBP', 'USD']))),
})

/**
 * GET /api/payments/plans/availability/: which plans can be bought now, and in which currencies.
 * Public. If it cannot be read nothing is shown as on sale, which is the safe answer.
 */
export async function getPlanAvailability(): Promise<PlanAvailability> {
  try {
    const { data } = await apiClient.get('/api/payments/plans/availability/')
    return availabilitySchema.parse(data).plans
  } catch {
    return {}
  }
}
