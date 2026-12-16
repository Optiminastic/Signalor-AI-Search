import { z } from 'zod'

import { apiGet } from '@/lib/api/client'
import { authHeaders } from '@/lib/api/organizations'
import type { Paging } from '@/lib/api/paging'

/**
 * Platform viewers (Signalor staff): `GET /api/organizations/platform/`. Always sent
 * as the signed-in user, never as a viewed customer. `viewer` is false for everyone
 * else, with no brands.
 */
const platformBrandSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string().nullable().optional(),
  url: z.string(),
  owner_email: z.string(),
  created_at: z.string(),
})

const platformSchema = z.object({
  viewer: z.boolean(),
  brands: z.array(platformBrandSchema),
  /** Every matching brand, for the pager (older backends leave it out). */
  total: z.number().optional(),
})

export type PlatformBrand = z.infer<typeof platformBrandSchema>
export type PlatformBrands = z.infer<typeof platformSchema>

/** Every customer's brands (or, with paging, one page of them). */
export async function getPlatformBrands(query = '', paging?: Paging): Promise<PlatformBrands> {
  const body = await apiGet<unknown>('/api/organizations/platform/', {
    params: {
      q: query.trim() || undefined,
      page: paging ? String(paging.page) : undefined,
      page_size: paging ? String(paging.pageSize) : undefined,
    },
    headers: await authHeaders(),
    ownAccount: true,
  })
  return platformSchema.parse(body)
}
