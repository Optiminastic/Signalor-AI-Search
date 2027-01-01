'use server'

import { redirect } from 'next/navigation'

import { deleteWebsiteSignIn, isStaffPasswordLogin } from '@/lib/delete-website-sign-in'

import type { FormState } from './actions'
import { api, ApiError } from './api'
import type { Deletion } from './types'

const field = (form: FormData, name: string): string => String(form.get(name) ?? '').trim()

/** Start deleting a customer account: the backend checks the admin role and the typed email, then
 *  removes their data in the background. Their website sign-in goes now. A staff login is never
 *  touched. */
export async function deleteUserAction(
  target: { email: string; thenGoToList: boolean },
  _prev: FormState,
  form: FormData,
): Promise<FormState> {
  const { email, thenGoToList } = target
  if (isStaffPasswordLogin(email))
    return { error: 'This is a staff login for the website, so it can’t be deleted here.' }
  try {
    await api(`/users/${encodeURIComponent(email)}/delete/`, {
      method: 'POST',
      body: { confirm: field(form, 'confirm'), reason: field(form, 'reason') },
    })
  } catch (err) {
    if (err instanceof ApiError) return { error: err.message }
    throw err
  }
  if (!(await deleteWebsiteSignIn(email)))
    return {
      error:
        'Their data is being deleted, but their website sign-in is not. Delete them again in a minute.',
    }
  if (thenGoToList) redirect('/users')
  return { error: null, ok: true }
}

/** How a delete is going. Null when that can't be read right now: ask again. */
export async function deletionStateAction(email: string): Promise<Deletion | null> {
  try {
    return await api<Deletion>(`/users/${encodeURIComponent(email)}/deletion/`)
  } catch (err) {
    if (err instanceof ApiError) return null
    throw err
  }
}
