'use client'

import { useSearchParams } from 'next/navigation'
import type { ComponentType } from 'react'

import { DashboardOutline } from '@/features/catalyst/components/DashboardOutline'
import { OverviewLoading } from '@/features/catalyst/components/overview/OverviewLoading'
import { PhoneLoading } from '@/features/catalyst/components/phone/PhoneLoading'
import { ActionsSkeleton } from '@/features/catalyst/components/skeletons/ActionsSkeleton'
import { AnswersSkeleton } from '@/features/catalyst/components/skeletons/AnswersSkeleton'
import { ArticlesSkeleton } from '@/features/catalyst/components/skeletons/ArticlesSkeleton'
import { BacklinksSkeleton } from '@/features/catalyst/components/skeletons/BacklinksSkeleton'
import { CalendarSkeleton } from '@/features/catalyst/components/skeletons/CalendarSkeleton'
import { CitedUrlsSkeleton } from '@/features/catalyst/components/skeletons/CitedUrlsSkeleton'
import { CompetitorPageSkeleton } from '@/features/catalyst/components/skeletons/CompetitorPageSkeleton'
import { CompetitorsSkeleton } from '@/features/catalyst/components/skeletons/CompetitorsSkeleton'
import { GeoPillarsSkeleton } from '@/features/catalyst/components/skeletons/GeoPillarsSkeleton'
import { OutcomesSkeleton } from '@/features/catalyst/components/skeletons/OutcomesSkeleton'
import { PromptPageSkeleton } from '@/features/catalyst/components/skeletons/PromptPageSkeleton'
import { PromptsSkeleton } from '@/features/catalyst/components/skeletons/PromptsSkeleton'
import { ShoppingSkeleton } from '@/features/catalyst/components/skeletons/ShoppingSkeleton'
import { SkeletonCard } from '@/features/catalyst/components/skeletons/SkeletonCard'
import { SkeletonHeading } from '@/features/catalyst/components/skeletons/SkeletonHeading'
import { SkeletonTabs } from '@/features/catalyst/components/skeletons/SkeletonTabs'
import { SocialSkeleton } from '@/features/catalyst/components/skeletons/SocialSkeleton'
import { TrendsSkeleton } from '@/features/catalyst/components/skeletons/TrendsSkeleton'
import { loadingPage, type LoadingPage } from '@/features/catalyst/page-loading'
import { phoneView } from '@/features/catalyst/phone-pages'
import { useIsPhone } from '@/hooks/useIsPhone'

type Inner = Exclude<LoadingPage, 'overview' | 'other'>

const SHAPES: Record<Inner, ComponentType> = {
  prompts: PromptsSkeleton,
  prompt: PromptPageSkeleton,
  'cited-urls': CitedUrlsSkeleton,
  trends: TrendsSkeleton,
  readiness: GeoPillarsSkeleton,
  competitors: CompetitorsSkeleton,
  competitor: CompetitorPageSkeleton,
  outcomes: OutcomesSkeleton,
  'ai-mentions': AnswersSkeleton,
  backlinks: BacklinksSkeleton,
  content: ArticlesSkeleton,
  calendar: CalendarSkeleton,
  actions: ActionsSkeleton,
  social: SocialSkeleton,
  shopping: ShoppingSkeleton,
}

/** Pages under Signals: its row of tabs comes first. */
const SIGNALS: Inner[] = [
  'prompts',
  'cited-urls',
  'trends',
  'readiness',
  'competitors',
  'outcomes',
  'ai-mentions',
]
/** Bodies that sit inside one white card. */
const IN_CARD: Inner[] = ['prompts', 'readiness']
/** Pages that draw their own title. */
const WHOLE: Inner[] = ['prompt', 'competitor']

function Shape({ page }: { page: Inner }): JSX.Element {
  const Body = SHAPES[page]
  if (WHOLE.includes(page)) return <Body />
  return (
    <div className="@container flex flex-col gap-3">
      {SIGNALS.includes(page) ? <SkeletonTabs count={5} /> : <SkeletonHeading />}
      {IN_CARD.includes(page) ? (
        <SkeletonCard className={page === 'prompts' ? 'overflow-hidden p-0' : 'p-4'}>
          <Body />
        </SkeletonCard>
      ) : (
        <Body />
      )}
    </div>
  )
}

/** The page being opened, as an outline, until we know the brand. */
export function PageLoading({ pathname }: { pathname: string }): JSX.Element {
  const params = useSearchParams()
  const page = loadingPage(pathname, params.get('tab'), params.get('view'))
  const isPhone = useIsPhone()
  const phone = isPhone ? phoneView(pathname, params.get('tab'), params.get('view')) : null
  if (phone) return <PhoneLoading view={phone} pathname={pathname} />
  return (
    <DashboardOutline>
      {page === 'overview' && <OverviewLoading />}
      {page === 'other' && <SkeletonHeading />}
      {page !== 'overview' && page !== 'other' && <Shape page={page} />}
    </DashboardOutline>
  )
}
