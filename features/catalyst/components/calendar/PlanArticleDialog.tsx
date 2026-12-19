'use client'

import { useState } from 'react'

import { CenterDialog } from '@/features/catalyst/components/CenterDialog'
import { DialogFooter } from '@/features/catalyst/components/content-studio/DialogFooter'
import { Field } from '@/features/catalyst/components/content-studio/Field'
import { SelectField } from '@/features/catalyst/components/content-studio/SelectField'
import { INPUT } from '@/features/catalyst/components/content-studio/settings-patch'
import { studioErrorMessage, useCreateArticle, useTemplates } from '@/hooks/useContentStudio'

interface PlanArticleDialogProps {
  slug: string
  /** YYYY-MM-DD to start with. */
  day: string
  onClose: () => void
}

const NO_TEMPLATES =
  'Save a template on the Content page first: planned articles are written from one.'
const HEADER = <h2 className="text-[16px] font-semibold text-[var(--cat-ink)]">Plan an article</h2>

interface PlanForm {
  topic: string
  day: string
  templateId: string
}

interface FieldsProps {
  value: PlanForm
  templates: { id: number; name: string }[]
  onChange: (value: PlanForm) => void
}

function PlanFields({ value, templates, onChange }: FieldsProps): JSX.Element {
  const options = Object.fromEntries(templates.map(t => [String(t.id), t.name]))
  return (
    <div className="flex flex-col gap-4 px-5 pb-5">
      <Field label="Topic" hint="What the article answers, e.g. a question buyers ask.">
        <input
          className={INPUT}
          value={value.topic}
          onChange={e => onChange({ ...value, topic: e.target.value })}
        />
      </Field>
      {templates.length ? (
        <SelectField
          label="Template"
          value={value.templateId}
          options={options}
          onChange={templateId => onChange({ ...value, templateId })}
        />
      ) : (
        <p className="text-[12.5px] text-[var(--cat-ink-3)]">{NO_TEMPLATES}</p>
      )}
      <Field
        label="Day"
        hint="It's written automatically the day before, ready for you to review and publish."
      >
        <input
          type="date"
          className={INPUT}
          value={value.day}
          onChange={e => onChange({ ...value, day: e.target.value })}
        />
      </Field>
    </div>
  )
}

/** Plan an article for a day with a template: it's written automatically the day before. */
export function PlanArticleDialog({ slug, day, onClose }: PlanArticleDialogProps): JSX.Element {
  const templates = useTemplates(slug).data?.templates ?? []
  const create = useCreateArticle(slug)
  const [form, setForm] = useState<PlanForm>({ topic: '', day, templateId: '' })
  const templateId = form.templateId || String(templates[0]?.id ?? '')
  const submit = (): void =>
    create.mutate(
      { topic: form.topic.trim(), template_id: Number(templateId), scheduled_for: form.day },
      { onSuccess: onClose },
    )
  return (
    <CenterDialog label="Plan an article" onClose={onClose} header={HEADER}>
      <PlanFields value={{ ...form, templateId }} templates={templates} onChange={setForm} />
      <DialogFooter
        label="Plan article"
        busy={create.isPending}
        error={create.isError ? studioErrorMessage(create.error) : ''}
        disabled={!form.topic.trim() || !templateId || !form.day}
        onCancel={onClose}
        onSubmit={submit}
      />
    </CenterDialog>
  )
}
