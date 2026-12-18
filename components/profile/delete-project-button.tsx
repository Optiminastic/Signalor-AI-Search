'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { requestBrandDeleteCode } from '@/lib/api/delete-code'
import { deleteOrganization } from '@/lib/api/organizations'
import { useSession } from '@/lib/auth-client'
import { Trash2 } from '@/lib/icons'

import { DeleteConfirmFlow } from './delete-confirm-flow'

interface DeleteProjectButtonProps {
  id: number
  name: string
}

/** Trash action on a project/brand row: opens the delete dialog (name, then emailed code). */
export function DeleteProjectButton({ id, name }: DeleteProjectButtonProps): JSX.Element {
  const router = useRouter()
  const queryClient = useQueryClient()
  const email = useSession().data?.user?.email ?? ''
  const [open, setOpen] = useState(false)

  const handleDelete = async (code: string): Promise<void> => {
    await deleteOrganization(id, code)
    // The server-rendered list refreshes; client caches (brand switcher, runs) too.
    await queryClient.invalidateQueries()
    router.refresh()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Delete ${name}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--cat-ink-3)] transition hover:bg-[rgba(229,72,77,0.1)] hover:text-[#E5484D]"
      >
        <Trash2 className="h-4 w-4" />
      </button>
      {open && (
        <DeleteConfirmFlow
          title="Delete brand"
          description="This permanently deletes the brand and all of its analyses. It cannot be undone."
          typeText={name}
          copyLabel="Copy brand name"
          email={email}
          confirmLabel={`Delete ${name}`}
          requestCode={() => requestBrandDeleteCode(id)}
          onDelete={handleDelete}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
