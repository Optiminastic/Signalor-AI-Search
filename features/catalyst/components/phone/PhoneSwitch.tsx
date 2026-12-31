'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import type { ComponentType, ReactNode } from 'react'

import { PhoneCited } from '@/features/catalyst/components/phone/PhoneCited'
import { PhoneCompetitors } from '@/features/catalyst/components/phone/PhoneCompetitors'
import { PhoneDashboard } from '@/features/catalyst/components/phone/PhoneDashboard'
import { PhoneDesktopPage } from '@/features/catalyst/components/phone/PhoneDesktopPage'
import { PhoneErrorsPage } from '@/features/catalyst/components/phone/PhoneErrorsPage'
import { PhoneReadiness } from '@/features/catalyst/components/phone/PhoneReadiness'
import { PhoneResponses } from '@/features/catalyst/components/phone/PhoneResponses'
import { phoneView, type PhoneView } from '@/features/catalyst/phone-pages'
import { useIsPhone } from '@/hooks/useIsPhone'

const PAGES: Record<PhoneView, ComponentType> = {
  dashboard: PhoneDashboard,
  responses: PhoneResponses,
  cited: PhoneCited,
  readiness: PhoneReadiness,
  competitors: PhoneCompetitors,
  errors: PhoneErrorsPage,
  desktop: PhoneDesktopPage,
}

/** On a phone, a brand's page is replaced by its phone version. Anywhere else nothing changes. */
export function PhoneSwitch({ children }: { children: ReactNode }): JSX.Element {
  const isPhone = useIsPhone()
  const pathname = usePathname()
  const params = useSearchParams()
  const view = isPhone ? phoneView(pathname, params.get('tab'), params.get('view')) : null
  if (!view) return <>{children}</>
  const Page = PAGES[view]
  return <Page />
}
