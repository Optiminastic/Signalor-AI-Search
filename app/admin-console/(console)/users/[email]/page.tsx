import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { DeleteUser } from '@/features/admin/components/DeleteUser'
import { OverrideForm } from '@/features/admin/components/OverrideForm'
import { Card, CardHead, PageHeader, Pill, statusTone } from '@/features/admin/components/ui'
import { BacklinkCredits } from '@/features/admin/components/user/BacklinkCredits'
import { CreditHistory } from '@/features/admin/components/user/CreditHistory'
import { Credits } from '@/features/admin/components/user/Credits'
import { HealthReasons, SummaryStrip } from '@/features/admin/components/user/Health'
import {
  BillingRisk,
  Problems,
  QuickActions,
  Setup,
  Source,
  UsageResults,
} from '@/features/admin/components/user/Insights'
import { Profile, Subscription } from '@/features/admin/components/user/Profile'
import { StaffNotes } from '@/features/admin/components/user/Notes'
import {
  BlockedActions,
  Brands,
  DripHistory,
  Invoices,
  Overrides,
  Team,
  Timeline,
} from '@/features/admin/components/user/Sections'
import { api, ApiError } from '@/features/admin/lib/api'
import { titleCase, usageHref, userHref } from '@/features/admin/lib/format'
import type {
  CreditHistory as History,
  CreditWallet,
  Me,
  Usage,
  UserDetail,
} from '@/features/admin/lib/types'

type Props = {
  params: Promise<{ email: string }>
  searchParams: Promise<{ history?: string; limit?: string }>
}

export async function generateMetadata({ params }: Props): Promise<{ title: string }> {
  return { title: decodeURIComponent((await params).email) }
}

async function load(
  email: string,
  historyPage: number,
): Promise<[UserDetail, Usage, History, CreditWallet]> {
  const path = `/users/${encodeURIComponent(email)}`
  try {
    return await Promise.all([
      api<UserDetail>(`${path}/`),
      api<Usage>(`${path}/usage/`),
      api<History>(`${path}/credit-history/`, { query: { page: historyPage, page_size: 15 } }),
      api<CreditWallet>(`${path}/credits/`),
    ])
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 400)) notFound()
    throw err
  }
}

function Badges({ d }: { d: UserDetail }): ReactNode {
  const p = d.profile
  return (
    <span className="mt-1 flex flex-wrap items-center gap-1.5">
      {d.subscription ? (
        <Pill tone={statusTone(d.subscription.status)}>
          {d.subscription.plan_label} · {titleCase(d.subscription.status)}
        </Pill>
      ) : (
        <Pill>No subscription</Pill>
      )}
      {p.is_internal ? <Pill tone="brand">Internal</Pill> : null}
      {p.account_type === 'agency' ? <Pill>Agency</Pill> : null}
      {p.is_free_email ? <Pill>Personal email</Pill> : null}
      {!p.in_sign_in_directory ? <Pill tone="warn">Not in sign-in records</Pill> : null}
    </span>
  )
}

export default async function UserPage({ params, searchParams }: Props): Promise<ReactNode> {
  const email = decodeURIComponent((await params).email)
  const query = await searchParams
  const historyPage = Math.min(50, Math.max(1, Number(query.history ?? 1) || 1))
  const [[detail, usage, history, wallet], me] = await Promise.all([
    load(email, historyPage),
    api<Me>('/auth/me/'),
  ])
  // Current effective value per limit key (per-brand meters share one limit), shown as the form's hint.
  const current: Record<string, number | null> = {
    ...Object.fromEntries(usage.meters.map(m => [m.key, m.limit])),
    max_autofix_regens: usage.regenerations_per_fix.limit,
  }

  return (
    <div className="cat-rise space-y-5">
      <Link
        href="/users"
        className="text-ink-2 hover:text-ink inline-flex items-center gap-1 text-[13px]"
      >
        <ArrowLeft size={14} strokeWidth={1.8} />
        Users
      </Link>
      <PageHeader
        title={detail.profile.name || email}
        sub={
          <>
            {detail.profile.name ? <span>{email}</span> : null}
            <Badges d={detail} />
          </>
        }
        actions={
          <>
            <QuickActions email={email} />
            <Link href={usageHref(email)} className="btn btn-sm">
              AI usage
            </Link>
            {me.is_admin ? <DeleteUser email={email} thenGoToList /> : null}
          </>
        }
      />

      <SummaryStrip d={detail} />
      <HealthReasons d={detail} />

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <Setup d={detail} />
          <UsageResults d={detail} />
          <Problems d={detail} />
          <Credits usage={usage} basePath={userHref(email)} />
          {!detail.profile.is_internal ? (
            <Card id="change-limit">
              <CardHead
                title="Change a limit for this user"
                action="Overrides replace the plan's number for this account only"
              />
              <Overrides d={detail} />
              <OverrideForm
                key={query.limit ?? 'default'}
                email={email}
                current={current}
                initialKey={query.limit}
              />
            </Card>
          ) : null}
          <CreditHistory email={email} history={history} />
          <Brands d={detail} />
        </div>
        <div className="min-w-0 space-y-2">
          <Profile d={detail} />
          <Subscription d={detail} />
          <BillingRisk d={detail} />
          <BacklinkCredits wallet={wallet} canAdjust />
          <Invoices d={detail} />
          <Source d={detail} />
          <Team d={detail} />
          <Card id="staff-notes">
            <CardHead title="Staff notes" action="Visible to staff only" />
            <StaffNotes email={email} notes={detail.notes} />
          </Card>
          <BlockedActions d={detail} />
          <DripHistory d={detail} />
          <Timeline d={detail} />
        </div>
      </div>
    </div>
  )
}
