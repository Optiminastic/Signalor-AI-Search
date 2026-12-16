'use client'

import { patchSettings, type SectionProps } from './settings-patch'
import { ToggleRow } from './ToggleRow'

/** Tables, quotes, lists, plus the YouTube video. */
export function FormattingSection({ settings, onChange }: SectionProps): JSX.Element {
  const f = settings.formatting
  const set = (values: Partial<typeof f>): void =>
    onChange(patchSettings(settings, 'formatting', values))
  return (
    <div>
      <ToggleRow
        label="Tables"
        hint="One comparison table where it helps, built only from known facts."
        on={f.tables}
        onChange={tables => set({ tables })}
      />
      <ToggleRow
        label="Quotes and tips"
        hint="A short highlighted tip. Never attributed to a real person."
        on={f.quotes}
        onChange={quotes => set({ quotes })}
      />
      <ToggleRow
        label="Bulleted lists"
        hint="Lists inside sections for easy scanning."
        on={f.lists}
        onChange={lists => set({ lists })}
      />
      <ToggleRow
        label="YouTube video"
        hint="Embed the top matching YouTube video after the first section."
        on={settings.videos.youtube}
        onChange={youtube => onChange(patchSettings(settings, 'videos', { youtube }))}
      />
    </div>
  )
}
