import Link from 'next/link'
import type { ReactNode } from 'react'

import { BrandFavicon } from '@/features/catalyst/components/competitors/BrandFavicon'
import type { AccountBrand } from '@/lib/api/account-settings'

import { brandSettingsPath } from '../settings-tabs'
import { OUTLINE_BUTTON, TEXT_LINK } from '../shared/settings-styles'
import { StatusChip } from '../shared/StatusChip'

import { AppLogo } from './AppLogo'
import { appLogo } from './apps'
import { analysesUsed, changeWords, nextAnalysis, profileState } from './brand-words'
import { VisibilityLine } from './VisibilityLine'

function Line({ label, children }: { label: string; children: ReactNode }): JSX.Element {
  return (
    <div className="flex min-h-9 items-center justify-between gap-3 border-t border-[var(--cat-border-soft)] py-1.5">
      <dt className="text-[var(--cat-ink-3)]">{label}</dt>
      <dd className="text-right font-medium text-[var(--cat-ink)]">{children}</dd>
    </div>
  )
}

function Visibility({ brand }: { brand: AccountBrand }): JSX.Element {
  const change = changeWords(brand.visibility_change)
  const measured = brand.visibility !== null
  return (
    <div className="my-3 flex min-h-[52px] items-end justify-between gap-2">
      <div>
        <p className="text-[24px] leading-tight font-bold tracking-tight text-[var(--cat-ink)] tabular-nums">
          {measured ? `${brand.visibility}%` : 'None yet'}
        </p>
        <p className="text-[12px] text-[var(--cat-ink-3)]">
          AI visibility{change ? `, ${change}` : ''}
        </p>
      </div>
      <VisibilityLine points={brand.visibility_trend} />
    </div>
  )
}

function Apps({ brand }: { brand: AccountBrand }): JSX.Element {
  if (brand.apps.length === 0) {
    return (
      <Link href={`/dashboard/${brand.slug}/integrations`} className={TEXT_LINK}>
        Connect
      </Link>
    )
  }
  return (
    <span className="flex flex-wrap items-center justify-end gap-1.5">
      {brand.apps.map(a => (
        <AppLogo key={a.provider} src={appLogo(a.provider)} label={a.label} />
      ))}
      <Link href={`/dashboard/${brand.slug}/integrations`} className={`${TEXT_LINK} ml-1`}>
        Manage
      </Link>
    </span>
  )
}

/** One brand: its result, what it uses of the plan, and how it is set up. */
export function BrandSummaryCard({ brand }: { brand: AccountBrand }): JSX.Element {
  const profile = profileState(brand.profile_status)
  return (
    <section className="cat-card-edge flex min-w-0 flex-col rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <BrandFavicon domain={brand.domain} name={brand.name} color="#e04a3d" size={30} />
        <div className="min-w-0">
          <h3 className="truncate text-[14px] font-semibold text-[var(--cat-ink)]">{brand.name}</h3>
          <p className="truncate text-[12px] text-[var(--cat-ink-3)]">{brand.domain}</p>
        </div>
        <Link href={`/dashboard/${brand.slug}`} className={`${TEXT_LINK} ml-auto self-start`}>
          Dashboard
        </Link>
      </div>
      <Visibility brand={brand} />
      <dl className="mb-3 text-[13px]">
        <Line label="Prompts">{brand.prompts}</Line>
        <Line label="Analyses, 30 days">{analysesUsed(brand)}</Line>
        <Line label="Next analysis">{nextAnalysis(brand)}</Line>
        <Line label="Connected apps">
          <Apps brand={brand} />
        </Line>
        <Line label="Brand profile">
          <Link href={brandSettingsPath(brand.slug)}>
            <StatusChip tone={profile.tone}>{profile.text}</StatusChip>
          </Link>
        </Line>
      </dl>
      <Link href={brandSettingsPath(brand.slug)} className={`${OUTLINE_BUTTON} mt-auto w-full`}>
        Settings
      </Link>
    </section>
  )
}
