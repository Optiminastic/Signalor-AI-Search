'use client'

import {
  IconHelpCircleFilled,
  IconMoonFilled,
  IconSunFilled,
  IconUsersGroup,
} from '@tabler/icons-react'
import Link from 'next/link'

import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'
import { NavItem } from '@/features/catalyst/components/NavItem'
import { NavSection } from '@/features/catalyst/components/NavSection'
import { OnboardingDock } from '@/features/catalyst/components/onboarding/OnboardingDock'
import { SidebarLogo } from '@/features/catalyst/components/SidebarLogo'
import { SidebarUser } from '@/features/catalyst/components/SidebarUser'
import { WorkspaceSwitcher } from '@/features/catalyst/components/WorkspaceSwitcher'
import {
  ACTIONS_NAV,
  CALENDAR_NAV,
  INTEGRATIONS_NAV,
  MAIN_NAV,
  OPTIMIZATION_NAV,
  PLAN_NAV,
  SIGNALS_NAV,
  SOCIAL_NAV,
} from '@/features/catalyst/constants'
import { useIsPlatformViewer } from '@/hooks/usePlatformViewer'
import { useTaskCount } from '@/hooks/useTaskCount'
import { X } from '@/lib/icons'
import { routes } from '@/lib/routes'

const FOOTER_ROW =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium text-[var(--cat-ink-2)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

function DarkModeToggle(): JSX.Element {
  const { dark, toggle } = useCatalystTheme()
  return (
    <button type="button" onClick={toggle} className={FOOTER_ROW}>
      {dark ? <IconSunFilled size={17} /> : <IconMoonFilled size={17} />}
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  )
}

/** Plan card + utility links (dark mode, help), pinned above the user card. */
function SidebarFooter({ collapsed }: { collapsed: boolean }): JSX.Element {
  if (collapsed) return <></>
  return (
    <div className="flex flex-col gap-0.5">
      <DarkModeToggle />
      <Link href="/help" className={FOOTER_ROW}>
        <IconHelpCircleFilled size={17} />
        Help
      </Link>
    </div>
  )
}

interface SidebarContentProps {
  collapsed: boolean
  onClose?: () => void
}

/**
 * The nav as labelled sections (Monitor / Optimize / Connect) rather than
 * collapsible groups, so every page is one glance away. Overview and Actions sit
 * on top, unlabelled.
 */
/** Signalor staff only: the list of every customer's brands. */
function StaffNav({ collapsed }: { collapsed: boolean }): JSX.Element | null {
  if (!useIsPlatformViewer()) return null
  return (
    <NavSection label="Signalor staff" collapsed={collapsed}>
      <NavItem
        icon={IconUsersGroup}
        label="All customers"
        href={routes.customers}
        collapsed={collapsed}
      />
    </NavSection>
  )
}

function SidebarNav({ collapsed }: { collapsed: boolean }): JSX.Element {
  const taskCount = useTaskCount()
  // Real open-task count on the Actions item (hidden when 0), not a hardcoded badge.
  const actionsNav = { ...ACTIONS_NAV, badge: taskCount || undefined }
  // Expanded, px-1 keeps the selected row's ring clear of the scroll clip; collapsed
  // rows are a fixed w-9 centred on the rail, so no padding there.
  return (
    <nav
      aria-label="Dashboard"
      className={`mt-4 flex flex-col ${collapsed ? 'items-center' : 'px-1'}`}
    >
      <NavSection collapsed={collapsed}>
        <NavItem {...MAIN_NAV[0]} collapsed={collapsed} />
        <NavItem {...PLAN_NAV} collapsed={collapsed} />
        <NavItem {...CALENDAR_NAV} collapsed={collapsed} />
        <NavItem {...actionsNav} collapsed={collapsed} />
      </NavSection>
      <NavSection label="Monitor" collapsed={collapsed}>
        <NavItem {...SIGNALS_NAV} collapsed={collapsed} />
      </NavSection>
      <NavSection label="Optimize" collapsed={collapsed}>
        {OPTIMIZATION_NAV.map(item => (
          <NavItem key={item.label} {...item} collapsed={collapsed} />
        ))}
      </NavSection>
      <NavSection label="Connect" collapsed={collapsed}>
        <NavItem {...INTEGRATIONS_NAV} collapsed={collapsed} />
        <NavItem {...SOCIAL_NAV} collapsed={collapsed} />
      </NavSection>
      <StaffNav collapsed={collapsed} />
    </nav>
  )
}

export function SidebarContent({ collapsed, onClose }: SidebarContentProps): JSX.Element {
  // shrink-0 on the header + footer so a tall sidebar (high zoom) compresses the
  // scrolling nav, never the pinned brand card / user — that compression was
  // clipping the brand card's top content.
  return (
    <>
      <div className="shrink-0">
        <div className="flex items-center pb-0.5">
          <SidebarLogo collapsed={collapsed} />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="ml-auto grid h-7 w-7 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)] lg:hidden"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <WorkspaceSwitcher collapsed={collapsed} />
      </div>
      <SidebarNav collapsed={collapsed} />
      {/* mt-auto pins the footer to the bottom when the sidebar has room; when
          content is taller than the panel the whole sidebar scrolls instead. */}
      <div className="mt-auto shrink-0 pt-2">
        <OnboardingDock collapsed={collapsed} />
        <SidebarFooter collapsed={collapsed} />
        <SidebarUser collapsed={collapsed} />
      </div>
    </>
  )
}
