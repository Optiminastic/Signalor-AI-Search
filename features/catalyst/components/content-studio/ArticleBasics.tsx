'use client'

import type { ArticleTemplate } from '@/lib/api/content-studio'

import { Field } from './Field'
import { INPUT } from './settings-patch'

export interface Basics {
  topic: string
  keyword: string
  templateId: number | null
}

interface ArticleBasicsProps {
  value: Basics
  templates: ArticleTemplate[]
  onChange: (next: Partial<Basics>) => void
}

/** Topic, target keyword and the template to start from. */
export function ArticleBasics({ value, templates, onChange }: ArticleBasicsProps): JSX.Element {
  return (
    <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
      <Field label="Topic" hint="What the article should answer.">
        <input
          className={INPUT}
          autoFocus
          maxLength={500}
          placeholder="How to choose a wedding venue in Mumbai"
          value={value.topic}
          onChange={e => onChange({ topic: e.target.value })}
        />
      </Field>
      <Field label="Target keyword" hint="Optional.">
        <input
          className={INPUT}
          maxLength={200}
          value={value.keyword}
          onChange={e => onChange({ keyword: e.target.value })}
        />
      </Field>
      <Field label="Template">
        <select
          className={INPUT}
          value={value.templateId ?? ''}
          onChange={e => onChange({ templateId: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">Default setup</option>
          {templates.map(t => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </Field>
    </div>
  )
}
