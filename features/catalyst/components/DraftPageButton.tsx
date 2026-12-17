'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { draftPagePath } from '@/features/catalyst/components/prompt-tracker/draft-page-cta'
import { useBrandPath } from '@/hooks/useBrandPath'
import { draftErrorMessage, useCreateDraft } from '@/hooks/useContentDrafts'
import { Loader2, Sparkles } from '@/lib/icons'

interface DraftPageButtonProps {
  /** What the new page is about; Content Studio writes the draft on it. */
  topic: string
}

/** One click from a prompt or a cited source to a draft page written on a topic. */
export function DraftPageButton({ topic }: DraftPageButtonProps): JSX.Element {
  const router = useRouter()
  const brandPath = useBrandPath()
  const create = useCreateDraft()

  const start = (): void =>
    create.mutate(
      { topic },
      {
        onSuccess: draft => router.push(draftPagePath(brandPath, draft.id)),
        onError: error => toast.error(draftErrorMessage(error, 'Could not start the draft.')),
      },
    )

  return (
    <button
      type="button"
      onClick={start}
      disabled={create.isPending}
      className="inline-flex h-7 items-center gap-1 rounded-md border border-[#e04a3d] px-2 text-[11px] font-medium whitespace-nowrap text-[#c53f34] transition-colors hover:bg-[rgba(224,74,61,0.08)] disabled:opacity-50"
    >
      {create.isPending ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
      Draft page
    </button>
  )
}
