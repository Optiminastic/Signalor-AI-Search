'use client'

import type { TablerIcon } from '@tabler/icons-react'
import { useParams, usePathname } from 'next/navigation'

import { TransitionLink } from '@/components/TransitionLink'

interface NavItemProps {
  icon: TablerIcon
  /** Brand-relative sub-path (e.g. 'tasks', '' for overview) or an absolute
   *  path starting with '/' for account-level pages (e.g. '/dashboard/team'). */
  href: string
  label: string
  badge?: number
  collapsed?: boolean
  /** Extra brand-relative paths that also count as "on this page" (drill-downs). */
  alsoMatch?: string[]
}

/** Resolve a nav entry's href against the active brand slug in the URL. */
export function resolveHref(href: string, slug: string | undefined): string {
  if (href.startsWith('/')) return href
  if (!slug) return '/dashboard'
  return href ? `/dashboard/${slug}/${href}` : `/dashboard/${slug}`
}

function Trailing({ badge }: { badge?: number }): JSX.Element | null {
  if (!badge) return null
  return (
    <span className="min-w-[20px] rounded-full bg-[var(--cat-hover)] px-1.5 text-center text-[11px] leading-[18px] font-semibold text-[var(--cat-ink-2)] tabular-nums">
      {badge}
    </span>
  )
}

function isActive(pathname: string, href: string, isIndex: boolean): boolean {
  if (href === '#') return false
  if (pathname === href) return true
  // The brand index (/dashboard/<slug>) must not stay active on every sub-page.
  return !isIndex && pathname.startsWith(`${href}/`)
}

interface ActiveArgs {
  pathname: string
  href: string
  slug: string | undefined
  alsoMatch?: string[]
}

/**
 * Whether this entry represents the current page.
 *
 * On a slug-less page (/dashboard/brands, /dashboard/team) every brand-relative
 * href collapses to '/dashboard', which then prefix-matched the current path and
 * lit up the entire sidebar. Nothing brand-scoped can be active without a brand.
 */
function isNavActive({ pathname, href, slug, alsoMatch }: ActiveArgs): boolean {
  if (!href.startsWith('/') && !slug) return false
  if (isActive(pathname, resolveHref(href, slug), href === '')) return true
  return (alsoMatch ?? []).some(sub => isActive(pathname, resolveHref(sub, slug), false))
}

function NavRight({
  collapsed,
  badge,
}: {
  collapsed?: boolean
  badge?: number
}): JSX.Element | null {
  if (!collapsed) return <Trailing badge={badge} />
  if (!badge) return null
  return <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-[#e04a3d]" />
}

export function NavItem({
  icon: Icon,
  label,
  href,
  badge,
  collapsed,
  alsoMatch,
}: NavItemProps): JSX.Element {
  const pathname = usePathname()
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : undefined
  const fullHref = resolveHref(href, slug)
  const active = isNavActive({ pathname, href, slug, alsoMatch })
  // Quiet, flat rows: the selected page is a white pill outlined by a hairline (the
  // same surface as the Overview cards); the rest are muted until hovered.
  const stateClass = active
    ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--cat-card-border)]'
    : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

  return (
    <TransitionLink
      href={fullHref}
      title={collapsed ? label : undefined}
      className={`relative flex items-center justify-between overflow-hidden rounded-lg px-2.5 py-[7px] transition-colors duration-150 ${collapsed ? 'w-9 justify-center px-0' : 'w-full'} ${stateClass}`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon
          size={18}
          className={`shrink-0 ${active ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]'}`}
        />
        {!collapsed && (
          <span
            className={`truncate text-[13.5px] whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}
          >
            {label}
          </span>
        )}
      </span>
      <NavRight collapsed={collapsed} badge={badge} />
    </TransitionLink>
  )
}
