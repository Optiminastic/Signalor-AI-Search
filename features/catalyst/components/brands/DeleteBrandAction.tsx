'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { DeleteConfirmFlow } from '@/components/profile/delete-confirm-flow'
import type { Brand } from '@/features/catalyst/brands-data'
import { requestBrandDeleteCode } from '@/lib/api/delete-code'
import { deleteOrganization } from '@/lib/api/organizations'
import { useSession } from '@/lib/auth-client'

/**
 * "Delete brand" in the brand settings danger zone. Opens one dialog: type the
 * brand's name (the delete is permanent and takes its analyses with it), enter the
 * one-time code emailed to the owner, then the organization is deleted and the
 * person returns to the brands list.
 */
export function DeleteBrandAction({ brand }: { brand: Brand }): JSX.Element {
  const router = useRouter()
  const queryClient = useQueryClient()
  const email = useSession().data?.user?.email ?? ''
  const [open, setOpen] = useState(false)

  const handleDelete = async (code: string): Promise<void> => {
    await deleteOrganization(brand.id, code)
    // Every cached view of the workspace (brand list, switcher, runs) is stale now.
    await queryClient.invalidateQueries()
    router.push('/dashboard/brands')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-9 rounded-md border border-[rgba(229,72,77,0.5)] px-3.5 text-[13px] font-medium text-[#E5484D] transition-colors hover:bg-[rgba(229,72,77,0.08)]"
      >
        Delete brand
      </button>
      {open && (
        <DeleteConfirmFlow
          title="Delete brand"
          description="This permanently deletes the brand and all of its analyses. It cannot be undone."
          typeText={brand.name}
          copyLabel="Copy brand name"
          email={email}
          confirmLabel="Delete brand permanently"
          requestCode={() => requestBrandDeleteCode(brand.id)}
          onDelete={handleDelete}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
