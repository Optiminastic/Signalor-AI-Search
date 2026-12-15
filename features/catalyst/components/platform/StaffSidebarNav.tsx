'use client'

import { IconUsersGroup } from '@tabler/icons-react'
import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import Link from 'next/link'

import { CustomerSections } from '@/features/catalyst/components/CustomerSections'
import { NavItem } from '@/features/catalyst/components/NavItem'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useViewAsActions, useViewAsOwner } from '@/hooks/usePlatformViewer'
import { X } from '@/lib/icons'
import { routes } from '@/lib/routes'

import { ActivityFeed } from './ActivityFeed'

const EASE: Transition['ease'] = [0.22, 1, 0.36, 1]
const ROW =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

/** "All customers": a link on the list, or leaves the viewed account when one is open. */
function AllCustomersRow({
  collapsed,
  viewing,
}: {
  collapsed: boolean
  viewing: boolean
}): JSX.Element {
  const { exit } = useViewAsActions()
  if (!viewing) {
    return (
      <NavItem
        icon={IconUsersGroup}
        label="All customers"
        href={routes.customers}
        collapsed={collapsed}
      />
    )
  }
  return (
    <button
      type="button"
      onClick={exit}
      title="All customers"
      className={`${ROW} ${collapsed ? 'w-9 justify-center px-0' : ''}`}
    >
      <IconUsersGroup size={18} className="shrink-0 text-[var(--cat-ink-3)]" />
      {!collapsed && 'All customers'}
    </button>
  )
}

/** The opened brand, with its owner and a ✕ that goes back to all customers. */
function BrandRow({ owner, collapsed }: { owner: string; collapsed: boolean }): JSX.Element {
  const { activeOrg, orgSlug } = useActiveProject()
  const { exit } = useViewAsActions()
  const name = activeOrg?.name ?? 'Loading…'
  const avatar = (
    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[var(--cat-ink)] text-[11px] font-bold text-[var(--cat-card)]">
      {name.charAt(0).toUpperCase()}
    </span>
  )
  if (collapsed)
    return (
      <div title={`${name} · ${owner}`} className="my-1 grid w-9 place-items-center">
        {avatar}
      </div>
    )
  return (
    <div className="my-1 flex items-center gap-2 rounded-lg bg-[var(--cat-card)] px-2 py-1.5 ring-1 ring-[var(--cat-ink)]">
      <Link
        href={orgSlug ? `/dashboard/${orgSlug}` : routes.customers}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {avatar}
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[13px] font-semibold text-[var(--cat-ink)]">
            {name}
          </span>
          <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">{owner}</span>
        </span>
      </Link>
      <button
        type="button"
        onClick={exit}
        aria-label="Close this brand"
        className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]"
      >
        <X size={14} />
      </button>
    </div>
  )
}

interface PanelProps {
  collapsed: boolean
  fast: Transition
}

/** The opened brand, then its pages unfolding beneath it. */
function BrandPanel({
  owner,
  collapsed,
  fast,
  unfold,
}: PanelProps & { owner: string; unfold: Transition }): JSX.Element {
  return (
    <motion.div className="flex flex-col" exit={{ opacity: 0 }} transition={fast}>
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={fast}>
        <BrandRow owner={owner} collapsed={collapsed} />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        transition={unfold}
        className={`overflow-hidden ${collapsed ? '' : 'ml-3 border-l border-[var(--cat-border)] pl-1.5'}`}
      >
        <CustomerSections collapsed={collapsed} />
      </motion.div>
    </motion.div>
  )
}

/**
 * Staff sidebar. On All customers: a live activity feed. With a brand open: the
 * brand, and its pages nested beneath it. The two swap with a short fade and
 * unfold (instant for anyone who has reduced motion switched on).
 */
export function StaffSidebarNav({ collapsed }: { collapsed: boolean }): JSX.Element {
  const owner = useViewAsOwner()
  const reduce = useReducedMotion()
  const fast: Transition = reduce ? { duration: 0 } : { duration: 0.16, ease: EASE }
  const unfold: Transition = reduce ? { duration: 0 } : { duration: 0.26, ease: EASE }
  const feed = (
    <motion.div
      key="feed"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={fast}
    >
      <ActivityFeed />
    </motion.div>
  )
  return (
    <nav aria-label="Staff" className={`mt-4 flex flex-col ${collapsed ? 'items-center' : 'px-1'}`}>
      <AllCustomersRow collapsed={collapsed} viewing={Boolean(owner)} />
      <AnimatePresence mode="wait" initial={false}>
        {owner ? (
          <BrandPanel key="brand" owner={owner} collapsed={collapsed} fast={fast} unfold={unfold} />
        ) : (
          !collapsed && feed
        )}
      </AnimatePresence>
    </nav>
  )
}
