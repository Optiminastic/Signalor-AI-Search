'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import type { Brand } from '@/features/catalyst/brands-data'
import { ApiError } from '@/lib/api/client'
import { deleteOrganization } from '@/lib/api/organizations'
import { Loader2, Trash2 } from '@/lib/icons'

function deleteErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const body = err.data as { detail?: unknown } | null
    if (body && typeof body.detail === 'string' && body.detail) return body.detail
    if (err.message) return err.message
  }
  return 'Could not delete this brand. Please try again.'
}

interface ConfirmButtonsProps {
  canDelete: boolean
  busy: boolean
  onDelete: () => void
  onCancel: () => void
}

function ConfirmButtons({ canDelete, busy, onDelete, onCancel }: ConfirmButtonsProps): JSX.Element {
  return (
    <div className="mt-3 flex gap-2">
      <button
        type="button"
        onClick={onDelete}
        disabled={!canDelete}
        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#E5484D] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#d13b40] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
        Delete brand permanently
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="h-9 rounded-md border border-[var(--cat-border)] px-3.5 text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)]"
      >
        Cancel
      </button>
    </div>
  )
}

interface ConfirmPanelProps {
  name: string
  busy: boolean
  error: string
  onDelete: () => void
  onCancel: () => void
}

/** The typed-name confirmation: the delete button unlocks once the name matches. */
function ConfirmPanel({ name, busy, error, onDelete, onCancel }: ConfirmPanelProps): JSX.Element {
  const [text, setText] = useState('')
  const matches = text.trim().toLowerCase() === name.trim().toLowerCase()

  return (
    <div className="w-full basis-full">
      <label htmlFor="delete-brand-confirm" className="text-[13px] text-[var(--cat-ink-2)]">
        Type <span className="font-semibold text-[#E5484D]">{name}</span> to permanently delete this
        brand and its analyses.
      </label>
      <input
        id="delete-brand-confirm"
        value={text}
        onChange={e => setText(e.target.value)}
        autoComplete="off"
        autoFocus
        disabled={busy}
        className="mt-2 h-9 w-full rounded-md border border-[rgba(229,72,77,0.5)] bg-[var(--cat-card)] px-3 text-[13px] text-[var(--cat-ink)] outline-none"
      />
      {error && (
        <p role="alert" className="mt-2 text-[12px] text-[#E5484D]">
          {error}
        </p>
      )}
      <ConfirmButtons
        canDelete={matches && !busy}
        busy={busy}
        onDelete={onDelete}
        onCancel={onCancel}
      />
    </div>
  )
}

function useDeleteBrand(id: number): {
  busy: boolean
  error: string
  setError: (message: string) => void
  handleDelete: () => Promise<void>
} {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async (): Promise<void> => {
    setBusy(true)
    setError('')
    try {
      await deleteOrganization(id)
      // Every cached view of the workspace (brand list, switcher, runs) is stale now.
      await queryClient.invalidateQueries()
      router.push('/dashboard/brands')
    } catch (err) {
      setError(deleteErrorMessage(err))
      setBusy(false)
    }
  }

  return { busy, error, setError, handleDelete }
}

/**
 * "Delete brand" in the brand settings danger zone. Asks for the brand's name
 * first (the delete is permanent and takes the brand's analyses with it), then
 * deletes the organization and returns to the brands list.
 */
export function DeleteBrandAction({ brand }: { brand: Brand }): JSX.Element {
  const [confirming, setConfirming] = useState(false)
  const { busy, error, setError, handleDelete } = useDeleteBrand(brand.id)

  if (confirming) {
    return (
      <ConfirmPanel
        name={brand.name}
        busy={busy}
        error={error}
        onDelete={() => void handleDelete()}
        onCancel={() => {
          setConfirming(false)
          setError('')
        }}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      className="h-9 rounded-md border border-[rgba(229,72,77,0.5)] px-3.5 text-[13px] font-medium text-[#E5484D] transition-colors hover:bg-[rgba(229,72,77,0.08)]"
    >
      Delete brand
    </button>
  )
}
