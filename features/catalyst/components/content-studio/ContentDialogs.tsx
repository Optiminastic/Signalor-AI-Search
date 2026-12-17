'use client'

import type { ArticleTemplate, ArticleTemplates } from '@/lib/api/content-studio'

import { ExportDialog } from './ExportDialog'
import { NewArticleDialog } from './NewArticleDialog'
import { PublicationsDialog } from './PublicationsDialog'
import { TemplateDialog } from './TemplateDialog'

export type ContentDialog =
  | { kind: 'article' }
  | { kind: 'export' }
  | { kind: 'publications' }
  | { kind: 'template'; template: ArticleTemplate | null }
  | null

interface ContentDialogsProps {
  slug: string
  dialog: Exclude<ContentDialog, null>
  templates: ArticleTemplates
  onClose: (openArticleId?: number) => void
}

/** Whichever pop-up is open: a new article, or a new/edited template. */
export function ContentDialogs({
  slug,
  dialog,
  templates,
  onClose,
}: ContentDialogsProps): JSX.Element {
  if (dialog.kind === 'export') return <ExportDialog slug={slug} onClose={() => onClose()} />
  if (dialog.kind === 'publications')
    return <PublicationsDialog slug={slug} onClose={() => onClose()} />
  if (dialog.kind === 'article') {
    return (
      <NewArticleDialog
        slug={slug}
        templates={templates.templates}
        defaults={templates.defaults}
        onClose={() => onClose()}
        onCreated={id => onClose(id)}
      />
    )
  }
  return (
    <TemplateDialog
      slug={slug}
      template={dialog.template}
      defaults={templates.defaults}
      onClose={() => onClose()}
    />
  )
}
