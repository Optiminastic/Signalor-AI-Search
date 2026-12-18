import { z } from 'zod'

import { apiPost } from './client'
import { authHeaders } from './organizations'

const sentSchema = z.object({ sent: z.literal(true) })

/**
 * POST /api/account/delete/code/ → email the signed-in owner a one-time code.
 * Deleting the account is refused without it.
 */
export async function requestAccountDeleteCode(email: string): Promise<void> {
  const data = await apiPost<unknown>(
    '/api/account/delete/code/',
    { email },
    { headers: await authHeaders() },
  )
  sentSchema.parse(data)
}

/**
 * POST /api/organizations/<id>/delete-code/ → email the brand's owner a one-time
 * code. Deleting the brand is refused without it.
 */
export async function requestBrandDeleteCode(id: number): Promise<void> {
  const data = await apiPost<unknown>(`/api/organizations/${id}/delete-code/`, undefined, {
    headers: await authHeaders(),
  })
  sentSchema.parse(data)
}
