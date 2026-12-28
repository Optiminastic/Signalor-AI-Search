'use client'

import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

import { BrandIdentity } from '@/features/catalyst/components/brands/BrandBits'
import { DataState } from '@/features/catalyst/components/DataState'
import { TAB_FOCUS } from '@/features/catalyst/components/tab-focus'
import { useBrands } from '@/hooks/useBrands'
import { ArrowUpRight } from '@/lib/icons'

import { brandSettingsPath } from './settings-tabs'

const SUBTABS = [
  { label: 'Profile', section: '' },
  { label: 'Analytics', section: 'analytics' },
  { label: 'General', section: 'general' },
] as const

function SubTabs({ slug }: { slug: string }): JSX.Element {
  const pathname = usePathname() ?? ''
  return (
    <nav
      aria-label="Brand settings"
      className="mb-5 flex gap-1 border-b border-[var(--cat-border)]"
    >
      {SUBTABS.map(({ label, section }) => {
        const href = brandSettingsPath(slug, section)
        const active = pathname === href
        return (
          <Link
            key={label}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`-mb-px ${TAB_FOCUS} border-b-2 px-3 py-2 text-[13px] font-medium transition-colors ${
              active
                ? 'border-[var(--cat-ink)] text-[var(--cat-ink)]'
                : 'border-transparent text-[var(--cat-ink-3)] hover:text-[var(--cat-ink)]'
            }`}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}

/** One brand inside Settings: breadcrumb, identity, and its Profile / Analytics / General tabs. */
export function BrandSettingsFrame({ children }: { children: ReactNode }): JSX.Element {
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const { data, isLoading, isError } = useBrands()
  const brand = data?.find(b => b.slug === slug)
  return (
    <DataState
      isLoading={isLoading}
      isError={isError}
      isEmpty={!isLoading && !brand}
      emptyTitle="Brand not found"
      emptyHint="It may have been removed, or belong to another workspace."
    >
      {brand && (
        <>
          <p className="mb-3 text-[12px] text-[var(--cat-ink-3)]">
            <Link href="/settings/brands" className="hover:text-[var(--cat-ink)]">
              Brands
            </Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-[var(--cat-ink)]">{brand.name}</span>
          </p>
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <BrandIdentity brand={brand} md />
            <Link
              href={`/dashboard/${brand.slug}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--cat-border)] bg-[var(--cat-card)] px-3 text-[12px] font-medium text-[var(--cat-ink)] transition hover:bg-[var(--cat-hover)]"
            >
              Open dashboard
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </header>
          <SubTabs slug={brand.slug} />
          {children}
        </>
      )}
    </DataState>
  )
}
