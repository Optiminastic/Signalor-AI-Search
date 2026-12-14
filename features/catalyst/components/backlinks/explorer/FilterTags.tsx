import { X } from '@/lib/icons'

const LABEL: Record<string, (v: string) => string> = {
  anchor: v => `Anchor: “${v || '(empty)'}”`,
  from: v => `From: ${v}`,
  to: v => `Linking to: ${v.replace(/^https?:\/\//, '')}`,
  follow: v => (v === 'follow' ? 'Follow only' : 'Nofollow only'),
  kind: v => (v === 'image' ? 'Image links' : 'Text links'),
  status: v => ({ live: 'Live', new: 'New', lost: 'Lost' })[v] ?? v,
  per_domain: () => 'One link per domain',
  band: v => `Authority ${v.replace('-', '–')}`,
  broken: () => 'Broken pages only',
}

interface FilterTagsProps {
  filters: Record<string, string>
  onClear: (key: string) => void
}

/** The active filters as removable tags, so a view opened from a link explains itself. */
export function FilterTags({ filters, onClear }: FilterTagsProps): JSX.Element | null {
  const active = Object.entries(filters).filter(([key]) => key in LABEL)
  if (active.length === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3">
      {active.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex max-w-full items-center gap-1 rounded-md border border-[var(--cat-card-border)] bg-[var(--cat-content)] py-0.5 pr-1 pl-2 text-[12px] text-[var(--cat-ink)]"
        >
          <span className="truncate">{LABEL[key](value)}</span>
          <button
            type="button"
            aria-label={`Remove filter ${LABEL[key](value)}`}
            onClick={() => onClear(key)}
            className="grid h-5 w-5 shrink-0 place-items-center rounded text-[var(--cat-ink-3)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
          >
            <X size={12} />
          </button>
        </span>
      ))}
    </div>
  )
}
