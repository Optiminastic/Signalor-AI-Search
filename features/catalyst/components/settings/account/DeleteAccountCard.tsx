'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { DeleteConfirmFlow } from '@/components/profile/delete-confirm-flow'
import { useAccountBrands, useAccountEmail } from '@/hooks/useAccountSettings'
import { deleteAccount, DELETE_ACCOUNT_CONFIRM } from '@/lib/api/account'
import type { AccountBrand } from '@/lib/api/account-settings'
import { requestAccountDeleteCode } from '@/lib/api/delete-code'
import { authClient, signOut } from '@/lib/auth-client'
import { clearClientSession } from '@/lib/clearClientSession'
import { routes } from '@/lib/routes'

import { countOf } from '../shared/settings-dates'
import { DANGER_BUTTON } from '../shared/settings-styles'

/** What would go, in the account's own numbers. */
function whatGoes(brands: AccountBrand[] | undefined): string {
  if (!brands || brands.length === 0) return 'Deletes your account and everything in it for good.'
  const prompts = brands.reduce((sum, b) => sum + b.prompts, 0)
  return `Deletes your ${countOf(brands.length, 'brand')}, ${countOf(prompts, 'prompt')} and every analysis for good.`
}

function DeleteAccountDialog({
  email,
  onClose,
}: {
  email: string
  onClose: () => void
}): JSX.Element {
  const queryClient = useQueryClient()
  const onDelete = async (code: string): Promise<void> => {
    await deleteAccount(email, code)
    await authClient.deleteUser().catch(() => {})
    await signOut().catch(() => {})
    clearClientSession(queryClient)
    // A full page load applies the cleared cookie, so a later sign-up starts clean.
    window.location.href = routes.home
  }

  return (
    <DeleteConfirmFlow
      title="Delete account"
      description="This permanently deletes your account, brands and analyses. It cannot be undone."
      typeText={DELETE_ACCOUNT_CONFIRM}
      copyLabel="Copy confirmation text"
      email={email}
      confirmLabel="Delete my account"
      requestCode={() => requestAccountDeleteCode(email)}
      onDelete={onDelete}
      onClose={onClose}
    />
  )
}

/** Deleting the account: typed confirmation, then a code by email. */
export function DeleteAccountCard(): JSX.Element {
  const email = useAccountEmail()
  const { data: brands } = useAccountBrands()
  const [open, setOpen] = useState(false)

  return (
    <section className="cat-card-edge flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-5 py-4">
      <div className="min-w-0">
        <h3 className="text-[14px] font-semibold text-[var(--cat-ink)]">Delete account</h3>
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">
          {whatGoes(brands)} We email you a code first.
        </p>
      </div>
      <button
        type="button"
        className={DANGER_BUTTON}
        disabled={!email}
        onClick={() => setOpen(true)}
      >
        Delete account
      </button>
      {open && <DeleteAccountDialog email={email} onClose={() => setOpen(false)} />}
    </section>
  )
}
