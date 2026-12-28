import type { Profile, ProfileEdits } from '@/lib/api/profile'

/** The form's starting values. Until a name is saved, the sign-in name fills it. */
export function initialEdits(profile: Profile, signInName: string): ProfileEdits {
  const saved = Boolean(profile.first_name || profile.last_name)
  const [first = '', ...rest] = signInName.trim().split(/\s+/)
  return {
    first_name: saved ? profile.first_name : first,
    last_name: saved ? profile.last_name : rest.join(' '),
    agency_name: profile.agency_name,
    role: profile.role,
  }
}

/** What is wrong with the form, or '' when it can be saved. */
export function profileProblem(edits: ProfileEdits): string {
  return edits.first_name.trim() ? '' : 'Enter your first name.'
}

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_PHOTO_BYTES = 2 * 1024 * 1024

export const PHOTO_ACCEPT = PHOTO_TYPES.join(',')

/** Why a chosen photo can't be used, or ''. The server checks the same limits. */
export function photoProblem(photo: { type: string; size: number }): string {
  if (!PHOTO_TYPES.includes(photo.type)) return 'Choose a JPG, PNG, WEBP or GIF.'
  return photo.size > MAX_PHOTO_BYTES ? 'Choose a photo under 2 MB.' : ''
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?'
}
