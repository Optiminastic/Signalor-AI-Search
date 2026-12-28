import { z } from 'zod'

import { apiGet } from './client'

const creditEntrySchema = z.object({
  id: z.number(),
  kind: z.string(),
  kind_label: z.string(),
  delta: z.number(),
  balance_after: z.number(),
  note: z.string().optional().default(''),
  created_at: z.string(),
  /** The backlink order this change belongs to. */
  order: z
    .object({
      id: z.number(),
      domain: z.string(),
      status: z.string(),
      brand_name: z.string(),
      brand_slug: z.string(),
    })
    .nullable()
    .optional(),
  /** The payment that added these credits; '' when none did. */
  payment_id: z.string().optional().default(''),
})

const creditsSchema = z.object({
  balance: z.number(),
  /** What one credit is worth in rupees (a display hint, set by the server). */
  credit_value_inr: z.number().nullable().optional(),
  history: z.array(creditEntrySchema).optional().default([]),
})

export type CreditEntry = z.infer<typeof creditEntrySchema>
export type Credits = z.infer<typeof creditsSchema>

/** GET /api/payments/credits/ — the signed-in account's own wallet and its last 50 entries. */
export async function getCredits(): Promise<Credits> {
  return creditsSchema.parse(await apiGet<unknown>('/api/payments/credits/'))
}
