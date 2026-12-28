'use client'

import { usePathname } from 'next/navigation'

import { Breadcrumbs } from '@/features/site/components/seo/breadcrumbs'
import { breadcrumbTrail } from '@/features/site/lib/breadcrumb-trail'

/** The tracker pages open with a row of links between them; the breadcrumb goes under it. */
const WITH_LINK_ROW = /^\/ai-visibility-tracker\//

/**
 * The breadcrumb, inside the top of the page: it sits in the space every page leaves above its
 * heading, so it adds no height and no box of its own.
 */
export function PageBreadcrumbs({ current }: { current?: string }): JSX.Element | null {
  const pathname = usePathname()
  const items = breadcrumbTrail(pathname, current)
  if (items.length === 0) return null
  return (
    <div className="relative z-10 mx-auto h-0 max-w-6xl px-6 lg:px-12">
      <div className={WITH_LINK_ROW.test(pathname) ? 'pt-[81px]' : 'pt-4'}>
        <Breadcrumbs items={items} />
      </div>
    </div>
  )
}
