'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { useActiveProject } from '@/hooks/useActiveProject'
import { useTemplates } from '@/hooks/useContentStudio'
import type { ArticleTemplate, ArticleTemplates } from '@/lib/api/content-studio'

import type { ContentDialog } from './ContentDialogs'
import type { ContentTab } from './ContentHome'

export interface ContentPage {
  slug: string | null
  tab: ContentTab
  openId: number | null
  dialog: ContentDialog
  templates: ArticleTemplates | undefined
  templatesLoading: boolean
  templatesError: boolean
  setTab: (tab: ContentTab) => void
  open: (id: number | null) => void
  setDialog: (dialog: ContentDialog) => void
  closeDialog: (openArticleId?: number) => void
  editTemplate: (template: ArticleTemplate) => void
}

/** State for the Content page: tab, open article and open pop-up. */
export function useContentPage(): ContentPage {
  // The brand in the address bar, never the one last picked in the switcher.
  const slug = useActiveProject().slug ?? null
  const params = useSearchParams()
  const linked = Number(params.get('article'))
  const fromAction = Number(params.get('action')) > 0
  // Page enhancer first; a link to an article or an Actions "Draft with Agent" lands on Articles.
  const [tab, setTab] = useState<ContentTab>(linked > 0 || fromAction ? 'articles' : 'enhancer')
  const [openId, open] = useState<number | null>(
    Number.isInteger(linked) && linked > 0 ? linked : null,
  )
  const [dialog, setDialog] = useState<ContentDialog>(null)
  const templates = useTemplates(slug)
  return {
    slug,
    tab,
    openId,
    dialog,
    templates: templates.data,
    templatesLoading: templates.isLoading,
    templatesError: templates.isError,
    setTab,
    open,
    setDialog,
    closeDialog: id => {
      setDialog(null)
      if (id) open(id)
    },
    editTemplate: template => setDialog({ kind: 'template', template }),
  }
}
