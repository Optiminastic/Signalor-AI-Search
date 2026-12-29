import { DOMAIN_CATEGORIES, type DomainCategory } from '@/features/catalyst/domain-categories'

/** A site's type: its colour in Domain analysis, then its name. */
export function DomainTypeLabel({ category }: { category: DomainCategory }): JSX.Element {
  const type = DOMAIN_CATEGORIES[category]
  return (
    <span className="flex min-w-0 items-center gap-1.5 text-[11.5px]">
      <span className="size-2 shrink-0 rounded-[2px]" style={{ background: type.color }} />
      <span className="truncate text-[var(--cat-ink-2)]">{type.label}</span>
    </span>
  )
}
