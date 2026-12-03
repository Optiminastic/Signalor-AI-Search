'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { CommunityInsights } from '@/features/catalyst/components/socials/community/CommunityInsights'
import { BRAND_SOFT, BRAND_STRONG } from '@/features/catalyst/constants'
import { useBrandPath } from '@/hooks/useBrandPath'

const TABS = [
  { key: 'reddit', label: 'Reddit' },
  { key: 'quora', label: 'Quora' },
] as const

export type SocialTab = (typeof TABS)[number]['key']

function Tabs({ active }: { active: SocialTab }): JSX.Element {
  const brandPath = useBrandPath()
  return (
    <nav aria-label="Social" className="flex items-center gap-1">
      {TABS.map(tab => {
        const on = tab.key === active
        return (
          <Link
            key={tab.key}
            href={`${brandPath('socials')}?view=${tab.key}`}
            aria-current={on ? 'page' : undefined}
            className={`rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors ${on ? 'font-semibold' : 'font-medium hover:bg-[var(--cat-hover)]'}`}
            style={
              on ? { background: BRAND_SOFT, color: BRAND_STRONG } : { color: 'var(--cat-ink-2)' }
            }
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}

/** Social: Reddit and Quora insights. One sidebar entry, tabs via ?view=. */
export function SocialView(): JSX.Element {
  const params = useSearchParams()
  const active = TABS.find(t => t.key === params.get('view'))?.key ?? 'reddit'
  return (
    <>
      <div className="cat-rise mb-3 flex shrink-0 flex-wrap items-center gap-3 border-b border-[var(--cat-border)] pb-3">
        <h1 className="text-[19px] font-bold tracking-tight text-[var(--cat-ink)]">Social</h1>
        <Tabs active={active} />
      </div>
      <CommunityInsights platform={active} />
    </>
  )
}
