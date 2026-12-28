import { z } from 'zod'

import { apiDelete, apiGet, apiPatch, apiPost } from './client'

const profileSchema = z.object({
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  photo_url: z.string().nullable(),
  /** False when the server has nowhere to keep photos. */
  photo_upload_available: z.boolean().optional().default(false),
  account_type: z.string().optional().default('individual'),
  agency_name: z.string().optional().default(''),
  role: z.string().optional().default(''),
  /** When the account's first record was made; null when unknown. */
  member_since: z.string().nullable().optional().default(null),
})

export type Profile = z.infer<typeof profileSchema>

/** What the person can change. Agency name and role are kept for agency accounts only. */
export type ProfileEdits = Pick<Profile, 'first_name' | 'last_name' | 'agency_name' | 'role'>

const photoSchema = z.object({ photo_url: z.string().nullable() })

/** GET /api/account/profile/ — the signed-in person's own profile. */
export async function getProfile(): Promise<Profile> {
  return profileSchema.parse(await apiGet<unknown>('/api/account/profile/'))
}

/** PATCH /api/account/profile/ — save the editable fields. */
export async function updateProfile(edits: ProfileEdits): Promise<void> {
  await apiPatch<unknown>('/api/account/profile/', edits)
}

/** POST /api/account/profile/photo/ — replace the profile photo. */
export async function uploadProfilePhoto(photo: File): Promise<string | null> {
  const form = new FormData()
  form.set('photo', photo)
  return photoSchema.parse(await apiPost<unknown>('/api/account/profile/photo/', form)).photo_url
}

/** DELETE /api/account/profile/photo/ — go back to initials. */
export async function removeProfilePhoto(): Promise<void> {
  await apiDelete<unknown>('/api/account/profile/photo/')
}
