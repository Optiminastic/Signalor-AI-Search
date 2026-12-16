'use client'

import { Field } from './Field'
import { TEXTAREA, patchSettings, type SectionProps } from './settings-patch'

/** Extra facts the writer may use, on top of the brand profile and website. */
export function KnowledgeSection({ settings, onChange }: SectionProps): JSX.Element {
  return (
    <Field
      label="Notes for the writer"
      hint="Facts, offers, prices or points to cover. The writer uses only these, your brand profile and your website, so nothing is made up."
    >
      <textarea
        className={`${TEXTAREA} min-h-[180px]`}
        value={settings.knowledge.notes}
        maxLength={4000}
        onChange={e => onChange(patchSettings(settings, 'knowledge', { notes: e.target.value }))}
      />
    </Field>
  )
}
