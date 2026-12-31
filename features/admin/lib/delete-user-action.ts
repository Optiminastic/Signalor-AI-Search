'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { deleteWebsiteSignIn, isStaffPasswordLogin } from '@/lib/delete-website-sign-in'

import type { FormState } from './actions'
import { api, ApiError } from './api'

const field = (form: FormData, name: string): string => String(form.get(name) ?? '').trim()

/** Delete a customer account: their data first, then their website sign-in. A staff login is
 *  never touched. The backend checks the admin role and the typed email. */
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
    return { error: 'Their data is deleted, but their website sign-in is not. Delete them again.' }
  // The console's pages live under app/admin-console; middleware hides that part of the path.
  revalidatePath('/admin-console/users')
  if (thenGoToList) redirect('/users')
  return { error: null, ok: true }
}
