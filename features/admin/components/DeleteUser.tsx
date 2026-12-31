import type { ReactNode } from 'react'

import { ConfirmAction } from '@/features/admin/components/ConfirmAction'
import { deleteUserAction } from '@/features/admin/lib/delete-user-action'

interface DeleteUserProps {
  email: string
  /** Leave the user's own page once it no longer exists. */
  thenGoToList?: boolean
}

function TypeEmail({ email }: { email: string }): ReactNode {
  return (
    <label className="text-ink flex flex-col gap-1 text-[13px] font-medium">
      <span className="break-words">Type {email} to confirm</span>
      <input
        name="confirm"
        required
        autoFocus
        autoComplete="off"
        spellCheck={false}
        className="field"
      />
    </label>
  )
}

/** Delete a customer account after typing its email. Any admin login they have stays. */
export function DeleteUser({ email, thenGoToList = false }: DeleteUserProps): ReactNode {
  return (
    <ConfirmAction
      trigger="Delete"
      label={`Delete ${email}`}
      title="Delete this account?"
      consequence="Deletes their brands, analyses, billing records and website sign-in for good. This can’t be undone. If they also have an admin login, it stays and keeps working."
      confirmLabel="Delete account"
      action={deleteUserAction.bind(null, { email, thenGoToList })}
      fields={<TypeEmail email={email} />}
    />
  )
}
