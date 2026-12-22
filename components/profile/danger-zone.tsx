'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { deleteAccount, DELETE_ACCOUNT_CONFIRM } from '@/lib/api/account'
import { requestAccountDeleteCode } from '@/lib/api/delete-code'
import { authClient, signOut } from '@/lib/auth-client'
import { clearClientSession } from '@/lib/clearClientSession'
import { LogOut, Trash2 } from '@/lib/icons'
import { routes } from '@/lib/routes'

import { DeleteConfirmFlow } from './delete-confirm-flow'

interface DangerZoneProps {
  email: string
}

/** Account actions: sign out, and irreversibly delete the account + all data. */
export function DangerZone({ email }: DangerZoneProps): JSX.Element {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [deleting, setDeleting] = useState(false)

  const handleLogout = async (): Promise<void> => {
    await signOut().catch(() => {})
    clearClientSession(queryClient)
    router.push(routes.signIn)
  }

  const handleDelete = async (code: string): Promise<void> => {
    await deleteAccount(email, code)
    await authClient.deleteUser().catch(() => {})
    await signOut().catch(() => {})
    clearClientSession(queryClient)
    // Hard navigation (not router.push): forces the browser to apply the
    // cleared session cookie and start from a blank in-memory state, so a
    // later sign-up is not shortcut past /sign-in by a lingering cookie.
    window.location.href = routes.home
  }

  return (
    <div className="rounded-xl border border-[rgba(229,72,77,0.35)] bg-[var(--cat-card)]">
      <div className="border-b border-[var(--cat-border-soft)] px-5 py-3.5">
        <h2 className="text-[14px] font-semibold text-[#E5484D]">Danger zone</h2>
        <p className="mt-0.5 text-xs text-[var(--cat-ink-3)]">
          Sign out of this device, or permanently delete your account.
        </p>
      </div>

      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-[13px] font-medium text-[var(--cat-ink)]">Sign out</p>
          <p className="text-xs text-[var(--cat-ink-3)]">End your session on this device.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] px-3 text-[13px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)]"
        >
          <LogOut className="h-3.5 w-3.5" />
          Log out
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--cat-border-soft)] px-5 py-4">
        <div>
          <p className="text-[13px] font-medium text-[var(--cat-ink)]">Delete account</p>
          <p className="text-xs text-[var(--cat-ink-3)]">
            Permanently deletes your account, brands and analyses. This cannot be undone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDeleting(true)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-[#E5484D] px-3 text-[13px] font-medium text-white transition hover:bg-[#d13b40]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>

      {deleting && (
        <DeleteConfirmFlow
          title="Delete account"
          description="This permanently deletes your account, brands and analyses. It cannot be undone."
          typeText={DELETE_ACCOUNT_CONFIRM}
          copyLabel="Copy confirmation text"
          email={email}
          confirmLabel="Delete my account"
          requestCode={() => requestAccountDeleteCode(email)}
          onDelete={handleDelete}
          onClose={() => setDeleting(false)}
        />
      )}
    </div>
  )
}
