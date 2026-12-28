'use client'

import Link from 'next/link'

import { useUsage } from '@/hooks/useAccountSettings'

import { TEXT_LINK } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

import { planIncludes } from './plan-includes'

/** The plan's limits in words. */
export function PlanIncludesCard(): JSX.Element {
  const { data, isError } = useUsage()
  return (
    <SettingsCard
      title="What the plan includes"
      flush
      action={
        <Link href="/settings/usage" className={TEXT_LINK}>
          See what you used
        </Link>
      }
    >
      <SettingsState what="plan limits" isError={isError} ready={Boolean(data)}>
        <dl className="px-5 pb-3 text-[13px]">
          {data &&
            planIncludes(data).map(row => (
              <div
                key={row.label}
                className="flex justify-between gap-4 border-t border-[var(--cat-border-soft)] py-2 first:border-t-0 first:pt-0"
              >
                <dt className="text-[var(--cat-ink-3)]">{row.label}</dt>
                <dd className="text-right font-medium text-[var(--cat-ink)]">{row.value}</dd>
              </div>
            ))}
        </dl>
      </SettingsState>
    </SettingsCard>
  )
}
