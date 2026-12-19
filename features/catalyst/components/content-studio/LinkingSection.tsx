'use client'

import type { RequiredLink } from '@/lib/api/content-studio'
import { Plus, X } from '@/lib/icons'

import { INPUT, patchSettings, type SectionProps } from './settings-patch'
import { ToggleRow } from './ToggleRow'

const MAX_LINKS = 10

interface LinkRowProps {
  link: RequiredLink
  onChange: (link: RequiredLink) => void
  onRemove: () => void
}

function LinkRow({ link, onChange, onRemove }: LinkRowProps): JSX.Element {
  return (
    <div className="flex items-center gap-2">
      <input
        className={INPUT}
        type="url"
        aria-label="Link address"
        placeholder="https://…"
        value={link.url}
        onChange={e => onChange({ ...link, url: e.target.value.trim() })}
      />
      <input
        className={`${INPUT} max-w-[40%]`}
        aria-label="Link words"
        placeholder="Linked words (optional)"
        value={link.anchor}
        onChange={e => onChange({ ...link, anchor: e.target.value })}
      />
      <button
        type="button"
        aria-label="Remove link"
        onClick={onRemove}
        className="grid h-[34px] w-[34px] shrink-0 cursor-pointer place-items-center rounded-md text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={14} />
      </button>
    </div>
  )
}

function LinkToggles({ settings, onChange }: SectionProps): JSX.Element {
  const l = settings.linking
  const set = (values: Partial<typeof l>): void =>
    onChange(patchSettings(settings, 'linking', values))
  return (
    <div>
      <ToggleRow
        label="Link to your own pages"
        hint="2 to 5 links to pages found on your website."
        on={l.internal_links}
        onChange={internal_links => set({ internal_links })}
      />
      <ToggleRow
        label="Cite outside sources"
        hint="Up to 3 trusted sources. Each address is checked and dropped if it doesn't load."
        on={l.external_links}
        onChange={external_links => set({ external_links })}
      />
    </div>
  )
}

/** Links to the brand's own pages, links that must appear, and outside sources. */
export function LinkingSection({ settings, onChange }: SectionProps): JSX.Element {
  const l = settings.linking
  const set = (values: Partial<typeof l>): void =>
    onChange(patchSettings(settings, 'linking', values))
  const setLink = (i: number, link: RequiredLink): void =>
    set({ required_links: l.required_links.map((old, j) => (j === i ? link : old)) })
  return (
    <div className="flex flex-col gap-4">
      <LinkToggles settings={settings} onChange={onChange} />
      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-semibold text-[var(--cat-ink-2)]">Links that must appear</p>
        {l.required_links.map((link, i) => (
          <LinkRow
            key={i}
            link={link}
            onChange={next => setLink(i, next)}
            onRemove={() => set({ required_links: l.required_links.filter((_, j) => j !== i) })}
          />
        ))}
        {l.required_links.length < MAX_LINKS ? (
          <button
            type="button"
            onClick={() => set({ required_links: [...l.required_links, { url: '', anchor: '' }] })}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[#e04a3d] hover:underline"
          >
            <Plus size={14} /> Add a link
          </button>
        ) : null}
      </div>
    </div>
  )
}
