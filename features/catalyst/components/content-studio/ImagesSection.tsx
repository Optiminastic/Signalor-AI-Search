'use client'

import { Field } from './Field'
import { SelectField } from './SelectField'
import { INPUT, patchSettings, type SectionProps } from './settings-patch'
import { ToggleRow } from './ToggleRow'

const COUNTS = { '0': 'None', '1': '1', '2': '2', '3': '3', '4': '4' }

/** Featured and in-article image briefs (alt text and a prompt for each). */
export function ImagesSection({ settings, onChange }: SectionProps): JSX.Element {
  const im = settings.images
  const set = (values: Partial<typeof im>): void =>
    onChange(patchSettings(settings, 'images', values))
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-lg bg-[var(--cat-hover)] px-3 py-2 text-[12px] text-[var(--cat-ink-2)]">
        Each article comes with image briefs: where the image goes, its alt text and a prompt to
        create it. Images themselves aren&apos;t generated yet.
      </p>
      <ToggleRow
        label="Featured image"
        hint="A brief for the main image at the top."
        on={im.featured_image}
        onChange={featured_image => set({ featured_image })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Images inside the article"
          value={String(im.in_article)}
          options={COUNTS}
          onChange={v => set({ in_article: Number(v) })}
        />
        <Field label="Style">
          <input
            className={INPUT}
            maxLength={60}
            placeholder="photographic"
            value={im.style}
            onChange={e => set({ style: e.target.value })}
          />
        </Field>
      </div>
    </div>
  )
}
