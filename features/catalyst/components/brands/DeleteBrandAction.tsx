'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { DeleteCodeStep } from '@/components/profile/delete-code-step'
import { deleteFlowErrorMessage } from '@/components/profile/delete-flow-error'
import { useDeleteCodeFlow, type DeleteCodeFlow } from '@/components/profile/use-delete-code-flow'
import type { Brand } from '@/features/catalyst/brands-data'
import { CopyButton } from '@/features/catalyst/components/CopyButton'
import { requestBrandDeleteCode } from '@/lib/api/delete-code'
import { deleteOrganization } from '@/lib/api/organizations'
import { useSession } from '@/lib/auth-client'
import { Loader2, Trash2 } from '@/lib/icons'

const DELETE_FAILED = 'Could not delete this brand. Please try again.'

interface ConfirmButtonsProps {
  canContinue: boolean
  sending: boolean
  onContinue: () => void
  onCancel: () => void
}

function ConfirmButtons({
  canContinue,
  sending,
  onContinue,
  onCancel,
}: ConfirmButtonsProps): JSX.Element {
  return (
    <div className="mt-3 flex gap-2">
      <button
        type="button"
        onClick={onContinue}
        disabled={!canContinue}
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#E5484D] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#d13b40] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        Email me a code
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={sending}
        className="h-9 rounded-md border border-[var(--cat-border)] px-3.5 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]"
      >
        Cancel
      </button>
    </div>
  )
}

const PROMPT_ID = 'delete-brand-confirm-label'

/** "Type <name> [copy] to permanently delete ...": the copy icon saves retyping the name. */
function TypeNamePrompt({ name }: { name: string }): JSX.Element {
  return (
    <p
      id={PROMPT_ID}
      className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-[var(--cat-ink-2)]"
    >
      Type <span className="font-semibold text-[#E5484D]">{name}</span>
      <CopyButton text={name.trim()} label="Copy brand name" iconOnly />
      to permanently delete this brand and its analyses.
    </p>
  )
}

interface ConfirmPanelProps {
  name: string
  sending: boolean
  error: string
  onContinue: () => void
  onCancel: () => void
}

/** The typed-name confirmation: "Email me a code" unlocks once the name matches. */
function ConfirmPanel({
  name,
  sending,
  error,
  onContinue,
  onCancel,
}: ConfirmPanelProps): JSX.Element {
  const [text, setText] = useState('')
  const matches = text.trim().toLowerCase() === name.trim().toLowerCase()

  return (
    <div className="w-full basis-full">
      <TypeNamePrompt name={name} />
      <input
        id="delete-brand-confirm"
        aria-labelledby={PROMPT_ID}
        value={text}
        onChange={e => setText(e.target.value)}
        autoComplete="off"
        autoFocus
        disabled={sending}
        className="mt-2 h-9 w-full rounded-md border border-[rgba(229,72,77,0.5)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none"
      />
      {error && (
        <p role="alert" className="mt-2 text-[12px] text-[#E5484D]">
          {error}
        </p>
      )}
      <ConfirmButtons
        canContinue={matches && !sending}
        sending={sending}
        onContinue={onContinue}
        onCancel={onCancel}
      />
    </div>
  )
}

function useDeleteBrand(id: number): {
  busy: boolean
  error: string
  setError: (message: string) => void
  handleDelete: (code: string) => Promise<void>
} {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async (code: string): Promise<void> => {
    setBusy(true)
    setError('')
    try {
      await deleteOrganization(id, code)
      // Every cached view of the workspace (brand list, switcher, runs) is stale now.
      await queryClient.invalidateQueries()
      router.push('/dashboard/brands')
    } catch (err) {
      setError(deleteFlowErrorMessage(err, DELETE_FAILED))
      setBusy(false)
    }
  }

  return { busy, error, setError, handleDelete }
}

interface BrandDeletion {
  confirming: boolean
  start: () => void
  cancel: () => void
  email: string
  busy: boolean
  error: string
  handleDelete: (code: string) => Promise<void>
  codeFlow: DeleteCodeFlow
}

/** Everything the brand delete flow needs: the typed step, the emailed code, the delete. */
function useBrandDeletion(brand: Brand): BrandDeletion {
  const [confirming, setConfirming] = useState(false)
  const email = useSession().data?.user?.email ?? ''
  const { busy, error, setError, handleDelete } = useDeleteBrand(brand.id)
  const codeFlow = useDeleteCodeFlow(() => requestBrandDeleteCode(brand.id))

  const cancel = (): void => {
    setConfirming(false)
    setError('')
    codeFlow.reset()
  }

  return {
    confirming,
    start: () => setConfirming(true),
    cancel,
    email,
    busy,
    error,
    handleDelete,
    codeFlow,
  }
}

/**
 * "Delete brand" in the brand settings danger zone. Asks for the brand's name
 * first (the delete is permanent and takes the brand's analyses with it), then
 * for a one-time code emailed to the owner, then deletes the organization and
 * returns to the brands list.
 */
export function DeleteBrandAction({ brand }: { brand: Brand }): JSX.Element {
  const flow = useBrandDeletion(brand)

  if (flow.confirming && flow.codeFlow.sent) {
    return (
      <DeleteCodeStep
        email={flow.email}
        confirmLabel="Delete brand permanently"
        busy={flow.busy}
        error={flow.error || flow.codeFlow.error}
        onResend={flow.codeFlow.send}
        onConfirm={code => void flow.handleDelete(code)}
        onCancel={flow.cancel}
      />
    )
  }

  if (flow.confirming) {
    return (
      <ConfirmPanel
        name={brand.name}
        sending={flow.codeFlow.sending}
        error={flow.codeFlow.error}
        onContinue={() => void flow.codeFlow.send()}
        onCancel={flow.cancel}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={flow.start}
      className="h-9 rounded-md border border-[rgba(229,72,77,0.5)] px-3.5 text-[13px] font-medium text-[#E5484D] transition-colors hover:bg-[rgba(229,72,77,0.08)]"
    >
      Delete brand
    </button>
  )
}
