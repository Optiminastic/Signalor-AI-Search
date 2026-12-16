'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { studioErrorMessage, useCreateArticle } from '@/hooks/useContentStudio'
import type { ArticleSettings, ArticleTemplate } from '@/lib/api/content-studio'

import { ArticleBasics, type Basics } from './ArticleBasics'
import { DialogFooter } from './DialogFooter'
import { SettingsForm } from './SettingsForm'

interface NewArticleDialogProps {
  slug: string
  templates: ArticleTemplate[]
  defaults: ArticleSettings
  onClose: () => void
  onCreated: (id: number) => void
}

const HEADER = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">New article</h2>

/** Topic, keyword and template, then the setup (pre-filled from the template) for this article. */
export function NewArticleDialog(props: NewArticleDialogProps): JSX.Element {
  const [basics, setBasics] = useState<Basics>({ topic: '', keyword: '', templateId: null })
  const [settings, setSettings] = useState<ArticleSettings>(props.defaults)
  const create = useCreateArticle(props.slug)

  const change = (next: Partial<Basics>): void => {
    setBasics(old => ({ ...old, ...next }))
    if ('templateId' in next) {
      setSettings(props.templates.find(t => t.id === next.templateId)?.settings ?? props.defaults)
    }
  }
  const submit = (): void => {
    const body = {
      topic: basics.topic.trim(),
      keyword: basics.keyword.trim(),
      template_id: basics.templateId,
      settings,
    }
    create.mutate(body, { onSuccess: article => props.onCreated(article.id) })
  }
  return (
    <CenterDialog wide label="New article" onClose={props.onClose} header={HEADER}>
      <div className="flex flex-col gap-5 px-5 pb-5">
        <ArticleBasics value={basics} templates={props.templates} onChange={change} />
        <SettingsForm settings={settings} onChange={setSettings} />
      </div>
      <DialogFooter
        label="Write article"
        busy={create.isPending}
        error={create.isError ? studioErrorMessage(create.error) : ''}
        disabled={basics.topic.trim().length < 3}
        onCancel={props.onClose}
        onSubmit={submit}
      />
    </CenterDialog>
  )
}
