import { IconHelpCircleFilled, IconMoonFilled, type TablerIcon } from '@tabler/icons-react'

import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import { NavSection } from '@/features/catalyst/components/NavSection'
import { SidebarLogo } from '@/features/catalyst/components/SidebarLogo'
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
import { ChevronDown } from '@/lib/icons'
import { cn } from '@/lib/utils'

import { SAMPLE_USER } from './dashboard-data'

/* The dashboard's own classes, so this stays a faithful copy of its sidebar. */
const SOFT_CARD =
  'bg-background-primary-default flex w-full items-center gap-2.5 rounded-2xl border border-[var(--cat-border-soft)] p-2'
const CHEVRON_BOX =
  'grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[var(--cat-card)] text-[var(--cat-ink-3)] shadow-xs'
const FOOTER_ROW =
  'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13px] font-medium text-[var(--cat-ink-2)]'
const ROW_ACTIVE =
  'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-[var(--cat-card-border)]'
const OPEN_TASKS = 3
const BRAND_TILE = '#18181b'

interface RowProps {
  icon: TablerIcon
  label: string
  active: boolean
  badge?: number
}

function Row({ icon: Icon, label, active, badge }: RowProps): JSX.Element {
  return (
    <span
      className={cn(
        'flex w-full items-center justify-between rounded-lg px-2.5 py-[7px]',
        active ? ROW_ACTIVE : 'text-[var(--cat-ink-2)]',
      )}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <Icon
          size={18}
          className={cn('shrink-0', active ? 'text-[var(--cat-ink)]' : 'text-[var(--cat-ink-3)]')}
        />
        <span className={cn('truncate text-[13.5px]', active ? 'font-semibold' : 'font-medium')}>
          {label}
        </span>
      </span>
      {badge && (
        <span className="min-w-[20px] rounded-full bg-[var(--cat-hover)] px-1.5 text-center text-[11px] leading-[18px] font-semibold text-[var(--cat-ink-2)] tabular-nums">
          {badge}
        </span>
      )}
    </span>
  )
}

function TwoLines({ title, detail }: { title: string; detail: string }): JSX.Element {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[13px] font-semibold text-[var(--cat-ink)]">
        {title}
      </span>
      <span className="block truncate text-[11px] text-[var(--cat-ink-3)]">{detail}</span>
    </span>
  )
}

function SidebarFooter(): JSX.Element {
  return (
    <div className="mt-auto pt-2">
      <span className={FOOTER_ROW}>
        <IconMoonFilled size={17} />
        Dark mode
      </span>
      <span className={FOOTER_ROW}>
        <IconHelpCircleFilled size={17} />
        Help
      </span>
      <div className={cn(SOFT_CARD, 'mt-3.5')}>
        <span className="bg-primary-strong grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full text-[12px] font-semibold text-white">
          {SAMPLE_USER.initials}
        </span>
        <TwoLines title={SAMPLE_USER.name} detail={SAMPLE_USER.email} />
        <span className={CHEVRON_BOX}>
          <ChevronDown size={14} />
        </span>
      </div>
    </div>
  )
}

/** The dashboard's sidebar, with `active` lit. Shown from the wide layout up. */
export function DashSidebar({ active }: { active: string }): JSX.Element {
  const row = (entry: { icon: TablerIcon; label: string }, badge?: number): JSX.Element => (
    <Row key={entry.label} {...entry} active={entry.label === active} badge={badge} />
  )
  return (
    <div className="hidden w-[248px] flex-none flex-col px-3 pt-4 pb-3 @[640px]:flex">
      <div className="flex shrink-0 items-center pb-0.5">
        <SidebarLogo />
      </div>
      <div className={cn(SOFT_CARD, 'mt-3')}>
        <BrandFavicon domain="" name="Northwind" color={BRAND_TILE} size={32} />
        <TwoLines title="Northwind" detail="northwind.com" />
        <span className={CHEVRON_BOX}>
          <ChevronDown size={14} />
        </span>
      </div>
      <div className="mt-4 flex flex-col px-1">
        <NavSection collapsed={false}>
          {row(MAIN_NAV[0] ?? PLAN_NAV)}
          {row(PLAN_NAV)}
          {row(ACTIONS_NAV, OPEN_TASKS)}
        </NavSection>
        <NavSection label="Monitor" collapsed={false}>
          {row(SIGNALS_NAV)}
          {row(REPORTS_NAV)}
        </NavSection>
        <NavSection label="Optimize" collapsed={false}>
          {OPTIMIZATION_NAV.map(entry => row(entry))}
        </NavSection>
        <NavSection label="Connect" collapsed={false}>
          {row(INTEGRATIONS_NAV)}
          {row(SOCIAL_NAV)}
        </NavSection>
      </div>
      <SidebarFooter />
    </div>
  )
}
