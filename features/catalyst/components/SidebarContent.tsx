'use client'

import { IconHelpCircleFilled, IconMoonFilled, IconSunFilled } from '@tabler/icons-react'
import Link from 'next/link'

import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'
import { CustomerSections } from '@/features/catalyst/components/CustomerSections'
import { OnboardingDock } from '@/features/catalyst/components/onboarding/OnboardingDock'
import { StaffSidebarNav } from '@/features/catalyst/components/platform/StaffSidebarNav'
import { SidebarLogo } from '@/features/catalyst/components/SidebarLogo'
import { SidebarUser } from '@/features/catalyst/components/SidebarUser'
import { WorkspaceSwitcher } from '@/features/catalyst/components/WorkspaceSwitcher'
import { useIsPlatformViewer } from '@/hooks/usePlatformViewer'
import { X } from '@/lib/icons'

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

function SidebarNav({ collapsed }: { collapsed: boolean }): JSX.Element {
  // Expanded, px-1 keeps the selected row's ring clear of the scroll clip; collapsed
  // rows are a fixed w-9 centred on the rail, so no padding there.
  return (
    <nav
      aria-label="Dashboard"
      className={`mt-4 flex flex-col ${collapsed ? 'items-center' : 'px-1'}`}
    >
      <CustomerSections collapsed={collapsed} />
    </nav>
  )
}

export function SidebarContent({ collapsed, onClose }: SidebarContentProps): JSX.Element {
  // Signalor staff have no brands of their own: they get the staff sidebar (activity
  // feed, or the opened customer's brand) instead of the brand switcher and menu.
  const isViewer = useIsPlatformViewer()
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
        {!isViewer && <WorkspaceSwitcher collapsed={collapsed} />}
      </div>
      {isViewer ? <StaffSidebarNav collapsed={collapsed} /> : <SidebarNav collapsed={collapsed} />}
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
