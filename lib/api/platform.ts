import { z } from 'zod'

import { apiGet } from '@/lib/api/client'
import { authHeaders } from '@/lib/api/organizations'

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
})

export type PlatformBrand = z.infer<typeof platformBrandSchema>
export type PlatformBrands = z.infer<typeof platformSchema>

export async function getPlatformBrands(query = ''): Promise<PlatformBrands> {
  const body = await apiGet<unknown>('/api/organizations/platform/', {
    params: { q: query.trim() || undefined },
    headers: await authHeaders(),
    ownAccount: true,
  })
  return platformSchema.parse(body)
}
