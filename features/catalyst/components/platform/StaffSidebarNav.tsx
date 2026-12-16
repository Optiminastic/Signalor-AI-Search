'use client'

import { IconUsersGroup } from '@tabler/icons-react'
import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import Link from 'next/link'

import { CustomerSections } from '@/features/catalyst/components/CustomerSections'
import { NavItem } from '@/features/catalyst/components/NavItem'
import { useActiveProject } from '@/hooks/useActiveProject'
import { useViewAsActions, useViewAsOwner } from '@/hooks/usePlatformViewer'
import { ChevronLeft, X } from '@/lib/icons'
import { routes } from '@/lib/routes'

import { ActivityFeed } from './ActivityFeed'

const EASE: Transition['ease'] = [0.22, 1, 0.36, 1]
// A real control, not a plain menu row: card, border and a back arrow when a brand is open.
const BACK =
  'flex w-full cursor-pointer items-center gap-2 rounded-lg border border-[var(--cat-control-border)] bg-[var(--cat-card)] px-2.5 py-[7px] text-[13.5px] font-semibold text-[var(--cat-ink)] shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition-colors hover:border-[#e04a3d]/40 hover:text-[#e04a3d]'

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
      className={`${BACK} ${collapsed ? 'w-9 justify-center px-0' : ''}`}
    >
      {collapsed ? (
        <IconUsersGroup size={18} className="shrink-0" />
      ) : (
        <>
          <ChevronLeft size={16} className="shrink-0" />
          <IconUsersGroup size={17} className="shrink-0" />
          All customers
        </>
      )}
    </button>
  )
}

function BrandLabel({ name, owner }: { name: string; owner: string }): JSX.Element {
  return (
    <span className="min-w-0 leading-tight">
      <span className="block text-[10px] font-semibold tracking-[0.08em] text-[#e04a3d] uppercase">
        Viewing
      </span>
      <span className="block truncate text-[13.5px] font-semibold text-[var(--cat-ink)]">
        {name}
      </span>
      <span className="block truncate text-[11.5px] text-[var(--cat-ink-3)]">{owner}</span>
    </span>
  )
}

/** The opened brand, with its owner and a ✕ that goes back to all customers. */
function BrandRow({ owner, collapsed }: { owner: string; collapsed: boolean }): JSX.Element {
  const { activeOrg, orgSlug } = useActiveProject()
  const { exit } = useViewAsActions()
  const name = activeOrg?.name ?? 'Loading…'
  const avatar = (
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#e04a3d] text-[12px] font-bold text-white">
      {name.charAt(0).toUpperCase()}
    </span>
  )
  if (collapsed)
    return (
      <div title={`${name} · ${owner}`} className="mt-3 mb-1 grid w-9 place-items-center">
        {avatar}
      </div>
    )
  return (
    <div className="mt-3 mb-1.5 flex items-center gap-2.5 rounded-xl bg-[#e04a3d]/[0.07] px-2.5 py-2 ring-1 ring-[#e04a3d]/25">
      <Link
        href={orgSlug ? `/dashboard/${orgSlug}` : routes.customers}
        className="flex min-w-0 flex-1 items-center gap-2"
      >
        {avatar}
        <BrandLabel name={name} owner={owner} />
      </Link>
      <button
        type="button"
        onClick={exit}
        aria-label="Close this brand"
        className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[#e04a3d]/10 hover:text-[#e04a3d]"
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
        className={`overflow-hidden ${collapsed ? '' : 'ml-[22px] border-l border-[#e04a3d]/20 pl-2'}`}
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
