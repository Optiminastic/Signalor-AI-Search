import { z } from 'zod'

import { apiGet } from './client'

const planSchema = z
  .object({
    key: z.string(),
    label: z.string(),
    price_inr: z.number().nullable().catch(null),
    list_price_inr: z.number().nullable().catch(null),
    pages: z.number().nullable().catch(null),
    prompts: z.number().nullable().catch(null),
    cadence: z.string().nullable().catch(null),
    credits: z.number().nullable().catch(null),
    free_articles: z.number().catch(0),
    brands: z.number().nullable().catch(null),
    is_free: z.boolean().catch(false),
    contact_sales: z.boolean().catch(false),
  })
  .transform(p => ({
    key: p.key,
    label: p.label,
    priceInr: p.price_inr,
    listPriceInr: p.list_price_inr,
    pages: p.pages,
    prompts: p.prompts,
    cadence: p.cadence,
    credits: p.credits,
    freeArticles: p.free_articles,
    brands: p.brands,
    isFree: p.is_free,
    contactSales: p.contact_sales,
  }))

const catalogueSchema = z
  .object({
    kind: z.enum(['individual', 'brand', 'agency']),
    requires_work_email: z.boolean().catch(false),
    currency: z.string().catch('INR'),
    period: z.string().catch('month'),
    plans: z.array(planSchema).catch([]),
  })
  .transform(c => ({
    kind: c.kind,
    requiresWorkEmail: c.requires_work_email,
    currency: c.currency,
    period: c.period,
    plans: c.plans,
  }))

export type PlanOption = z.infer<typeof planSchema>
export type PlanCatalogue = z.infer<typeof catalogueSchema>

/** GET /api/payments/plans/ — the plan ladder for the signed-in account's kind. */
export async function getPlanCatalogue(): Promise<PlanCatalogue> {
  return catalogueSchema.parse(await apiGet<unknown>('/api/payments/plans/'))
}
