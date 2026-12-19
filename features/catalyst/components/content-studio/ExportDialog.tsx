'use client'

import { useMutation, type UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'

import { ArticleChecklist } from '@/features/catalyst/components/calendar/ArticleChecklist'
import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { studioErrorMessage, useArticles } from '@/hooks/useContentStudio'
import { exportArticles, type ArticleExport } from '@/lib/api/content-studio'

import { downloadFile } from './article-download'
import { DialogFooter } from './DialogFooter'

interface ExportDialogProps {
  slug: string
  onClose: () => void
}

const HEADER = (
  <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Export for another blog</h2>
)
const STEPS =
  'For Squarespace: Settings, Import & export, Import, WordPress, then upload this file. ' +
  'Articles arrive as drafts. WordPress and many other blog tools import the same file.'

function useExport(slug: string): UseMutationResult<ArticleExport, unknown, number[]> {
  return useMutation<ArticleExport, unknown, number[]>({
    mutationFn: ids => exportArticles(slug, ids),
    onSuccess: file => downloadFile(file.filename, 'application/xml', file.content),
  })
}

/** Pick finished articles and download them as one WordPress import file. */
export function ExportDialog({ slug, onClose }: ExportDialogProps): JSX.Element {
  const articles = (useArticles(slug).data ?? []).filter(
    a => a.status === 'ready' || a.status === 'published',
  )
  const [picked, setPicked] = useState<number[]>([])
  const run = useExport(slug)
  return (
    <CenterDialog label="Export for another blog" onClose={onClose} header={HEADER}>
      <div className="flex flex-col gap-4 px-5 pb-5">
        <p className="text-[12.5px] text-[var(--cat-ink-2)]">{STEPS}</p>
        <ArticleChecklist articles={articles} picked={picked} onChange={setPicked} />
        {run.isSuccess ? (
          <p className="text-[12.5px] text-[var(--cat-ink-3)]">
            Downloaded {run.data.count} article{run.data.count === 1 ? '' : 's'}.
          </p>
        ) : null}
      </div>
      <DialogFooter
        label={`Download file${picked.length ? ` (${picked.length})` : ''}`}
        busy={run.isPending}
        error={run.isError ? studioErrorMessage(run.error) : ''}
        disabled={!picked.length}
        onCancel={onClose}
        onSubmit={() => run.mutate(picked)}
      />
    </CenterDialog>
  )
}
