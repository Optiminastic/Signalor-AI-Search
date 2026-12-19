'use client'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'

import { PublicationsPanel } from './PublicationsPanel'

interface PublicationsDialogProps {
  slug: string
  onClose: () => void
}

const HEADER = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Publications</h2>

/** Every send to the brand's sites, opened from the Publications button next to Export. */
export function PublicationsDialog({ slug, onClose }: PublicationsDialogProps): JSX.Element {
  return (
    <CenterDialog wide label="Publications" onClose={onClose} header={HEADER}>
      <div className="px-5 pb-5">
        <PublicationsPanel slug={slug} />
      </div>
    </CenterDialog>
  )
}
