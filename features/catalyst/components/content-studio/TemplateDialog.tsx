'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { studioErrorMessage, useSaveTemplate } from '@/hooks/useContentStudio'
import type { ArticleSettings, ArticleTemplate } from '@/lib/api/content-studio'

import { DialogFooter } from './DialogFooter'
import { Field } from './Field'
import { INPUT } from './settings-patch'
import { SettingsForm } from './SettingsForm'

interface TemplateDialogProps {
  slug: string
  template: ArticleTemplate | null
  defaults: ArticleSettings
  onClose: () => void
}

function NameField({ name, onName }: { name: string; onName: (n: string) => void }): JSX.Element {
  return (
    <div className="max-w-[360px]">
      <Field label="Template name">
        <input
          className={INPUT}
          autoFocus
          maxLength={80}
          placeholder="Local SEO guide"
          value={name}
          onChange={e => onName(e.target.value)}
        />
      </Field>
    </div>
  )
}

/** Create or edit a saved article setup. */
export function TemplateDialog({
  slug,
  template,
  defaults,
  onClose,
}: TemplateDialogProps): JSX.Element {
  const [name, setName] = useState(template?.name ?? '')
  const [settings, setSettings] = useState<ArticleSettings>(template?.settings ?? defaults)
  const save = useSaveTemplate(slug)
  const title = template ? 'Edit template' : 'New template'
  const header = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">{title}</h2>
  return (
    <CenterDialog wide label={title} onClose={onClose} header={header}>
      <div className="flex flex-col gap-5 px-5 pb-5">
        <NameField name={name} onName={setName} />
        <SettingsForm settings={settings} onChange={setSettings} />
      </div>
      <DialogFooter
        label="Save template"
        busy={save.isPending}
        error={save.isError ? studioErrorMessage(save.error) : ''}
        disabled={!name.trim()}
        onCancel={onClose}
        onSubmit={() =>
          save.mutate({ id: template?.id, name: name.trim(), settings }, { onSuccess: onClose })
        }
      />
    </CenterDialog>
  )
}
