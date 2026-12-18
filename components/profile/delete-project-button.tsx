'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { requestBrandDeleteCode } from '@/lib/api/delete-code'
import { deleteOrganization } from '@/lib/api/organizations'
import { useSession } from '@/lib/auth-client'
import { Check, Loader2, Trash2, X } from '@/lib/icons'

import { DeleteCodeStep } from './delete-code-step'
import { deleteFlowErrorMessage } from './delete-flow-error'
import { useDeleteCodeFlow } from './use-delete-code-flow'

const DELETE_FAILED = "Couldn't delete this brand. Please try again."

interface DeleteProjectButtonProps {
  id: number
  name: string
}

/**
 * Trash action on a project/brand row: confirm with the tick, then enter the
 * code emailed to the owner (it opens under the row) to delete the org.
 */
export function DeleteProjectButton({ id, name }: DeleteProjectButtonProps): JSX.Element {
  const router = useRouter()
  const queryClient = useQueryClient()
  const email = useSession().data?.user?.email ?? ''
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const codeFlow = useDeleteCodeFlow(() => requestBrandDeleteCode(id))

  const cancel = (): void => {
    setConfirming(false)
    setDeleteError('')
    codeFlow.reset()
  }

  const handleDelete = async (code: string): Promise<void> => {
    setBusy(true)
    setDeleteError('')
    try {
      await deleteOrganization(id, code)
      // The server-rendered list refreshes; client caches (brand switcher, runs) too.
      await queryClient.invalidateQueries()
      router.refresh()
    } catch (err) {
      setDeleteError(deleteFlowErrorMessage(err, DELETE_FAILED))
      setBusy(false)
    }
  }

  if (confirming && codeFlow.sent) {
    return (
      <div className="basis-full pt-2 pl-12">
        <DeleteCodeStep
          email={email}
          confirmLabel={`Delete ${name}`}
          busy={busy}
          error={deleteError || codeFlow.error}
          onResend={codeFlow.send}
          onConfirm={code => void handleDelete(code)}
          onCancel={cancel}
        />
      </div>
    )
  }

  if (codeFlow.sending) {
    return (
      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-[#E5484D]">
        <Loader2 className="h-4 w-4 animate-spin" />
      </span>
    )
  }

  if (confirming) {
    return (
      <span className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => void codeFlow.send()}
          aria-label={`Email me a code to delete ${name}`}
          title="Email me a code to delete this brand"
          className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E5484D] text-white transition hover:bg-[#d13b40]"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={cancel}
          aria-label="Cancel delete"
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
        >
          <X className="h-4 w-4" />
        </button>
      </span>
    )
  }

  return (
    <span className="flex shrink-0 items-center gap-2">
      {codeFlow.error && (
        <span role="alert" className="text-xs text-[#E5484D]">
          {codeFlow.error}
        </span>
      )}
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${name}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition hover:bg-[rgba(229,72,77,0.1)] hover:text-[#E5484D]"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </span>
  )
}
