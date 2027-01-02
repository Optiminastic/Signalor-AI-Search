'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import type { PageTexts } from '@/features/catalyst/components/tasks/detail/page-texts-model'
import { useActiveProject } from '@/hooks/useActiveProject'
import { writePageTexts } from '@/lib/api/fixes'

export interface PageTextsState {
  /** The new text of each page, with the person's own edits on top. */
  proposed: Record<string, string>
  edit: (url: string, text: string) => void
  write: () => void
  isWriting: boolean
  /** Why nothing was written, or ''. */
  error: string
}

/** The new titles or summaries of one action: written by the server, edited here. */
export function usePageTexts(recId: number | null, texts: PageTexts | null): PageTextsState {
  const { slug } = useActiveProject()
  const client = useQueryClient()
  const [edits, setEdits] = useState<Record<string, string>>({})

  const writing = useMutation({
    mutationFn: () => {
      if (!slug || recId === null) throw new Error('Open this action from your latest analysis.')
      return writePageTexts(slug, recId)
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['catalyst', 'task-recs'] }),
  })

  return {
    proposed: { ...texts?.rewrites, ...writing.data, ...edits },
    edit: (url, text) => setEdits(all => ({ ...all, [url]: text })),
    write: () => writing.mutate(),
    isWriting: writing.isPending,
    error: writing.error instanceof Error ? writing.error.message : '',
  }
}
