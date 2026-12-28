import Link from 'next/link'

import { ChevronRight, Home } from '@/lib/icons'
import type { TrailItem } from '@/features/site/lib/breadcrumb-trail'

function Crumb({ item, current }: { item: TrailItem; current: boolean }): JSX.Element {
  if (current) {
    return (
      <span aria-current="page" className="text-foreground truncate font-medium">
        {item.name}
      </span>
    )
  }
  if (!item.href) return <span className="shrink-0">{item.name}</span>
  return (
    <Link
      href={item.href}
      className="hover:text-foreground inline-flex shrink-0 items-center gap-1.5 transition-colors"
    >
      {item.href === '/' && <Home size={14} aria-hidden />}
      {item.name}
    </Link>
  )
}

/**
 * Where this page sits on the site; the last item is the page itself. The search-result
 * version comes from breadcrumbJsonLd().
 */
export function Breadcrumbs({ items }: { items: TrailItem[] }): JSX.Element {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-muted-foreground flex min-w-0 items-center gap-2 text-[13px]">
        {items.map((item, index) => (
          <li
            key={item.name}
            className={`flex items-center gap-2 ${index === items.length - 1 ? 'min-w-0' : 'shrink-0'}`}
          >
            {index > 0 && <ChevronRight size={14} aria-hidden className="shrink-0 opacity-60" />}
            <Crumb item={item} current={index === items.length - 1} />
          </li>
        ))}
      </ol>
    </nav>
  )
}
