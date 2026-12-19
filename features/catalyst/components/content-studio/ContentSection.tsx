'use client'

import {
  ARTICLE_TYPES,
  LANGUAGES,
  LENGTHS,
  POINTS_OF_VIEW,
  TONES,
  type ArticleSettings,
} from '@/lib/api/content-studio'

import { Field } from './Field'
import { SelectField } from './SelectField'
import { INPUT, patchSettings, type SectionProps } from './settings-patch'

type Content = ArticleSettings['content']
type Choice = 'article_type' | 'length' | 'tone' | 'point_of_view' | 'language'

const CHOICES: {
  key: Choice
  label: string
  options: readonly string[] | Record<string, string>
}[] = [
  { key: 'article_type', label: 'Article type', options: ARTICLE_TYPES },
  { key: 'length', label: 'Length', options: LENGTHS },
  { key: 'tone', label: 'Tone', options: TONES },
  { key: 'point_of_view', label: 'Point of view', options: POINTS_OF_VIEW },
  { key: 'language', label: 'Language', options: LANGUAGES },
]

/** Type, length, tone, voice, language and audience. */
export function ContentSection({ settings, onChange }: SectionProps): JSX.Element {
  const c = settings.content
  const set = (values: Partial<Content>): void =>
    onChange(patchSettings(settings, 'content', values))
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {CHOICES.map(choice => (
        <SelectField
          key={choice.key}
          label={choice.label}
          value={c[choice.key]}
          options={choice.options}
          // The options list is exactly the allowed values for this field.
          onChange={v => set({ [choice.key]: v } as Partial<Content>)}
        />
      ))}
      <Field label="Audience" hint="Who it's for, e.g. first-time home buyers in Pune.">
        <input
          className={INPUT}
          value={c.audience}
          maxLength={200}
          onChange={e => set({ audience: e.target.value })}
        />
      </Field>
    </div>
  )
}
