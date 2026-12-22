'use client'

import { NavItem } from '@/features/catalyst/components/NavItem'
import { NavSection } from '@/features/catalyst/components/NavSection'
import {
  ACTIONS_NAV,
  INTEGRATIONS_NAV,
  MAIN_NAV,
  OPTIMIZATION_NAV,
  PLAN_NAV,
  REPORTS_NAV,
  SIGNALS_NAV,
  SOCIAL_NAV,
} from '@/features/catalyst/constants'
import { useTaskCount } from '@/hooks/useTaskCount'

/**
 * A brand's pages as labelled sections (Monitor / Optimize / Connect) rather than
 * collapsible groups, so every page is one glance away. Overview, Plan and Actions
 * sit on top, unlabelled; Calendar lives in the top bar.
 */
export function CustomerSections({ collapsed }: { collapsed: boolean }): JSX.Element {
  const taskCount = useTaskCount()
  // Real open-task count on the Actions item (hidden when 0), not a hardcoded badge.
  const actionsNav = { ...ACTIONS_NAV, badge: taskCount || undefined }
  return (
    <>
      <NavSection collapsed={collapsed}>
        <NavItem {...MAIN_NAV[0]} collapsed={collapsed} />
        <NavItem {...PLAN_NAV} collapsed={collapsed} />
        <NavItem {...actionsNav} collapsed={collapsed} />
      </NavSection>
      <NavSection label="Monitor" collapsed={collapsed}>
        <NavItem {...SIGNALS_NAV} collapsed={collapsed} />
        <NavItem {...REPORTS_NAV} collapsed={collapsed} />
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
    </>
  )
}
