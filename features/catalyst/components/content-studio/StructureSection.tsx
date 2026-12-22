'use client'

import { Field } from './Field'
import { INPUT, patchSettings, type SectionProps } from './settings-patch'
import { ToggleRow } from './ToggleRow'

function CtaFields({ settings, onChange }: SectionProps): JSX.Element {
  const s = settings.structure
  const set = (values: Partial<typeof s>): void =>
    onChange(patchSettings(settings, 'structure', values))
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Call-to-action link" hint="Optional. Where readers should go next.">
        <input
          className={INPUT}
          type="url"
          placeholder="https://yoursite.com/contact"
          value={s.cta_url}
          onChange={e => set({ cta_url: e.target.value.trim() })}
        />
      </Field>
      <Field label="Button text">
        <input
          className={INPUT}
          placeholder="Book a free call"
          maxLength={80}
          value={s.cta_text}
          onChange={e => set({ cta_text: e.target.value })}
        />
      </Field>
    </div>
  )
}

/** Key takeaways, conclusion, FAQs and the call to action. */
export function StructureSection({ settings, onChange }: SectionProps): JSX.Element {
  const s = settings.structure
  const set = (values: Partial<typeof s>): void =>
    onChange(patchSettings(settings, 'structure', values))
  return (
    <div className="flex flex-col gap-4">
      <div>
        <ToggleRow
          label="Key takeaways"
          hint="3 to 5 bullet points near the top."
          on={s.key_takeaways}
          onChange={key_takeaways => set({ key_takeaways })}
        />
        <ToggleRow
          label="Conclusion"
          hint="A short closing paragraph."
          on={s.conclusion}
          onChange={conclusion => set({ conclusion })}
        />
        <ToggleRow
          label="FAQs"
          hint="4 to 6 questions and answers at the end, which AI answers often quote."
          on={s.faqs}
          onChange={faqs => set({ faqs })}
        />
      </div>
      <CtaFields settings={settings} onChange={onChange} />
    </div>
  )
}
