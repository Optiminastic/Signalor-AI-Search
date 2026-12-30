import {
  Activity,
  Ban,
  Link2,
  MailQuestion,
  Bell,
  Bot,
  Cpu,
  Mail,
  UserPlus,
  Building2,
  Coins,
  Filter,
  Gift,
  Inbox,
  LayoutGrid,
  LineChart,
  LogOut,
  PoundSterling,
  ScrollText,
  Users,
  Wallet,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { logoutAction } from '@/features/admin/lib/actions'

import { NavLink } from './NavLink'
import { SignalorMark } from './SignalorMark'

const ICON = { size: 16, strokeWidth: 1.6 } as const

/** The Signalor.ai identity, drawn exactly as the customer dashboard's sidebar draws it. */
export function BrandLogo({ sub }: { sub?: string }): ReactNode {
  return (
    <div className="flex items-center gap-2 px-2">
      <SignalorMark className="h-[26px] w-[26px] shrink-0 text-[var(--brand-mark)]" />
      <div className="leading-tight">
        <div className="font-brand text-ink text-[15px] font-semibold tracking-tight">
          Signalor.ai
        </div>
        {sub ? <div className="text-ink-3 text-[12px]">{sub}</div> : null}
      </div>
    </div>
  )
}

function Section({ label }: { label: string }): ReactNode {
  return <div className="eyebrow px-3 pt-4 pb-1.5">{label}</div>
}

function NewBadge({ count }: { count: number }): ReactNode {
  if (!count) return null
  return (
    <span className="bg-primary ml-auto rounded-sm px-1.5 py-px text-[11px] font-semibold text-white tabular-nums">
      {count}
      <span className="sr-only"> new</span>
    </span>
  )
}

export function Sidebar({
  staff,
  alerts = 0,
  critical = false,
  newLeads = 0,
  newBacklinkRequests = 0,
}: {
  staff: string
  alerts?: number
  critical?: boolean
  /** Lead-gen submissions nobody has handled yet. */
  newLeads?: number
  /** Customers' backlink requests nobody has picked up yet. */
  newBacklinkRequests?: number
}): ReactNode {
  return (
    <aside className="well bg-card hidden w-[236px] flex-none flex-col overflow-hidden rounded-[32px] px-3 py-4 lg:flex">
      <BrandLogo sub="Admin console" />
      {/* Only the menu scrolls (bar hidden); the account block stays pinned below it. */}
      <nav
        className="no-scrollbar mt-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
        aria-label="Console"
      >
        <Section label="Monitor" />
        <NavLink href="/">
          <LayoutGrid {...ICON} />
          Overview
        </NavLink>
        <NavLink href="/alerts">
          <Bell {...ICON} />
          Alerts
          {alerts ? (
            <span
              className={`ml-auto rounded-sm px-1.5 py-px text-[11px] font-semibold text-white tabular-nums ${critical ? 'bg-danger' : 'bg-warning'}`}
            >
              {alerts}
              <span className="sr-only"> open</span>
            </span>
          ) : null}
        </NavLink>
        <NavLink href="/users">
          <Users {...ICON} />
          Users
        </NavLink>
        <NavLink href="/brands">
          <Building2 {...ICON} />
          Brands
        </NavLink>
        <NavLink href="/leads">
          <Inbox {...ICON} />
          Leads
          <NewBadge count={newLeads} />
        </NavLink>
        <Section label="Business" />
        <NavLink href="/revenue">
          <PoundSterling {...ICON} />
          Revenue
        </NavLink>
        <NavLink href="/costs">
          <Coins {...ICON} />
          Costs &amp; margins
        </NavLink>
        <NavLink href="/backlinks">
          <Link2 {...ICON} />
          Backlinks
        </NavLink>
        <NavLink href="/backlink-requests">
          <MailQuestion {...ICON} />
          Backlink requests
          <NewBadge count={newBacklinkRequests} />
        </NavLink>
        <NavLink href="/funnel">
          <Filter {...ICON} />
          Funnel
        </NavLink>
        <NavLink href="/trends">
          <LineChart {...ICON} />
          Trends
        </NavLink>
        <Section label="Operations" />
        <NavLink href="/health">
          <Activity {...ICON} />
          System health
        </NavLink>
        <NavLink href="/ai-usage">
          <Cpu {...ICON} />
          AI usage
        </NavLink>
        <NavLink href="/providers">
          <Wallet {...ICON} />
          Provider credits
        </NavLink>
        <NavLink href="/growth">
          <Bot {...ICON} />
          Growth Agent
        </NavLink>
        <NavLink href="/referrals">
          <Gift {...ICON} />
          Referrals &amp; partners
        </NavLink>
        <NavLink href="/blocks">
          <Ban {...ICON} />
          Blocked actions
        </NavLink>
        <NavLink href="/drip">
          <Mail {...ICON} />
          Email drip
        </NavLink>
        <Section label="Records" />
        <NavLink href="/audit-log">
          <ScrollText {...ICON} />
          Audit log
        </NavLink>
        <NavLink href="/team">
          <UserPlus {...ICON} />
          Team &amp; access
        </NavLink>
      </nav>
      <div className="border-line-soft mx-1 mt-3 border-t pt-3">
        <div className="flex items-center gap-2.5 px-2">
          <span
            aria-hidden="true"
            className="bg-mist text-ink grid size-8 flex-none place-items-center rounded-full text-[13px] font-semibold uppercase"
          >
            {(staff || '?').charAt(0)}
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-ink-3 text-[11px]">Signed in as</div>
            <div className="text-ink truncate text-[13px] font-normal" title={staff}>
              {staff}
            </div>
          </div>
        </div>
        <form action={logoutAction} className="mt-2.5">
          <button
            type="submit"
            className="btn btn-sm hover:border-danger hover:text-danger w-full justify-center"
          >
            <LogOut size={14} strokeWidth={1.8} aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}

/** Compact top nav for < lg, where the sidebar is hidden. */
export function MobileNav(): ReactNode {
  return (
    <nav className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-2 lg:hidden" aria-label="Console">
      <NavLink href="/">Overview</NavLink>
      <NavLink href="/alerts">Alerts</NavLink>
      <NavLink href="/users">Users</NavLink>
      <NavLink href="/brands">Brands</NavLink>
      <NavLink href="/leads">Leads</NavLink>
      <NavLink href="/revenue">Revenue</NavLink>
      <NavLink href="/costs">Costs</NavLink>
      <NavLink href="/backlinks">Backlinks</NavLink>
      <NavLink href="/backlink-requests">Requests</NavLink>
      <NavLink href="/funnel">Funnel</NavLink>
      <NavLink href="/trends">Trends</NavLink>
      <NavLink href="/health">Health</NavLink>
      <NavLink href="/ai-usage">AI usage</NavLink>
      <NavLink href="/providers">Credits</NavLink>
      <NavLink href="/growth">Growth</NavLink>
      <NavLink href="/referrals">Referrals</NavLink>
      <NavLink href="/blocks">Blocks</NavLink>
      <NavLink href="/drip">Drip</NavLink>
      <NavLink href="/audit-log">Audit log</NavLink>
      <NavLink href="/team">Team</NavLink>
    </nav>
  )
}
