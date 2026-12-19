'use client'

import { useState } from 'react'

import { studioErrorMessage, useSaveTemplate } from '@/hooks/useContentStudio'
import type { ArticleSettings } from '@/lib/api/content-studio'

import { INPUT } from './settings-patch'

interface SaveAsTemplateProps {
  slug: string
  settings: ArticleSettings
}

/** The setup without this article's prompts, so the template fits any topic. */
function reusable(settings: ArticleSettings): ArticleSettings {
  const notes = settings.knowledge.notes.startsWith('Answer each of these')
    ? ''
    : settings.knowledge.notes
  return { ...settings, knowledge: { notes } }
}

/** "Save these settings as a template": reusable from step 2 of New article. */
export function SaveAsTemplate({ slug, settings }: SaveAsTemplateProps): JSX.Element {
  const [name, setName] = useState('')
  const save = useSaveTemplate(slug)
  const submit = (): void => save.mutate({ name: name.trim(), settings: reusable(settings) })
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-dashed border-[var(--cat-control-border)] px-3 py-2.5">
      <span className="text-[12.5px] font-semibold text-[var(--cat-ink)]">
        Save these settings as a template
      </span>
      <div className="flex gap-2">
        <input
          className={INPUT}
          value={name}
          placeholder="Template name"
          onChange={e => setName(e.target.value)}
        />
        <button
          type="button"
          disabled={name.trim().length < 2 || save.isPending}
          onClick={submit}
          className="h-[34px] shrink-0 cursor-pointer rounded-lg border border-[var(--cat-control-border)] px-3 text-[12.5px] font-semibold text-[var(--cat-ink)] hover:bg-[var(--cat-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {save.isPending ? 'Saving…' : 'Save template'}
        </button>
      </div>
      {save.isSuccess ? (
        <span className="text-[12px] text-[var(--cat-ink-3)]">Saved. It now shows in step 2.</span>
      ) : null}
      {save.isError ? (
        <span className="text-[12px] text-[#e04a3d]">{studioErrorMessage(save.error)}</span>
      ) : null}
    </div>
  )
}
