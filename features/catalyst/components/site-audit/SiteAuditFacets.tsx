'use client'

import { severityColor } from '@/features/catalyst/components/site-audit/site-audit-styles'
import type { Facet } from '@/features/catalyst/site-audit-pages'

interface FacetSection {
  title: string
  facets: Facet[]
}

interface SiteAuditFacetsProps {
  sections: FacetSection[]
  total: number
  active: Pick<Facet, 'group' | 'value'>
  onSelect: (facet: Pick<Facet, 'group' | 'value'>) => void
}

interface FacetButtonProps {
  facet: Facet
  on: boolean
  onSelect: SiteAuditFacetsProps['onSelect']
}

function FacetButton({ facet, on, onSelect }: FacetButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={() => onSelect(facet)}
      aria-pressed={on}
      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors ${
        on ? 'bg-[var(--cat-hover)] font-semibold' : 'hover:bg-[var(--cat-hover)]'
      } ${facet.count === 0 ? 'opacity-45' : ''}`}
    >
      {facet.severity && (
        <span
          className="mt-[5px] size-1.5 shrink-0 self-start rounded-full"
          style={{ background: severityColor(facet.severity) }}
        />
      )}
      {/* Wraps instead of truncating: "Redirect chain has 2 or more h..." hid the issue. */}
      <span className="min-w-0 flex-1 leading-snug break-words text-[var(--cat-ink)]">
        {facet.label}
      </span>
      <span className="text-[var(--cat-ink-3)] tabular-nums">{facet.count}</span>
    </button>
  )
}

/** Left rail: every page, then response codes, indexability and issues, each with a count. */
export function SiteAuditFacets({
  sections,
  total,
  active,
  onSelect,
}: SiteAuditFacetsProps): JSX.Element {
  const isOn = (f: Pick<Facet, 'group' | 'value'>): boolean =>
    f.group === active.group && f.value === active.value
  const all: Facet = { group: 'all', value: '', label: 'All pages', count: total }
  return (
    <nav aria-label="Filter pages" className="flex flex-col gap-4">
      <FacetButton facet={all} on={isOn(all)} onSelect={onSelect} />
      {sections.map(section => (
        <section key={section.title} className="flex flex-col gap-0.5">
          <h4 className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-[var(--cat-ink-3)] uppercase">
            {section.title}
          </h4>
          {section.facets.map(f => (
            <FacetButton key={`${f.group}-${f.value}`} facet={f} on={isOn(f)} onSelect={onSelect} />
          ))}
        </section>
      ))}
    </nav>
  )
}
