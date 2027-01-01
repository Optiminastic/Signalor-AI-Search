'use client'

import { useMemo, type ReactNode } from 'react'

import { ConfirmAction } from '@/features/admin/components/ConfirmAction'
import { deleteUserAction } from '@/features/admin/lib/delete-user-action'
import type { Deletion } from '@/features/admin/lib/types'
import { useDeletion } from '@/features/admin/lib/use-deletion'

interface DeleteUserProps {
  email: string
  /** Leave the user's own page once it no longer exists. */
  thenGoToList?: boolean
  /** A delete that was already started, or just failed. */
  deletion?: Deletion | null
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

/** Delete a customer account after typing its email. Any admin login they have stays. The delete
 *  runs in the background: this shows it until the account is gone. */
export function DeleteUser({
  email,
  thenGoToList = false,
  deletion = null,
}: DeleteUserProps): ReactNode {
  const { deleting, error, begin } = useDeletion(email, deletion)
  const action = useMemo(
    () => deleteUserAction.bind(null, { email, thenGoToList }),
    [email, thenGoToList],
  )
  if (deleting)
    return (
      <span role="status" data-deleting className="text-ink-2 text-[13px] whitespace-nowrap">
        Deleting…
      </span>
    )
  return (
    <div className="inline-flex flex-col items-end gap-1">
      <ConfirmAction
        trigger="Delete"
        label={`Delete ${email}`}
        title="Delete this account?"
        consequence="Deletes their brands, analyses, billing records and website sign-in for good. This can’t be undone. If they also have an admin login, it stays and keeps working."
        confirmLabel="Delete account"
        action={action}
        fields={<TypeEmail email={email} />}
        onDone={begin}
      />
      {error ? (
        <p role="alert" className="text-danger w-[170px] text-right text-[12px]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
