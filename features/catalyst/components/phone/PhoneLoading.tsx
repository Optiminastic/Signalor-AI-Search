import { PhoneCards } from '@/features/catalyst/components/phone/PhoneCards'
import { PhoneFrame } from '@/features/catalyst/components/phone/PhoneFrame'
import { PhoneListSkeleton } from '@/features/catalyst/components/phone/PhoneListSkeleton'
import { PhonePanel } from '@/features/catalyst/components/phone/PhonePanel'
import { PhoneSubPage } from '@/features/catalyst/components/phone/PhoneSubPage'
import { LOADING_OVERVIEW } from '@/features/catalyst/overview-loading'
import { desktopPage, PHONE_PAGES, type PhoneView } from '@/features/catalyst/phone-pages'

interface PhoneLoadingProps {
  view: PhoneView
  pathname: string
}

/** The phone page being opened, as an outline, until we know the brand. */
export function PhoneLoading({ view, pathname }: PhoneLoadingProps): JSX.Element {
  if (view === 'dashboard') {
    return (
      <PhoneFrame>
        <PhoneCards {...LOADING_OVERVIEW} pending />
      </PhoneFrame>
    )
  }
  const page = PHONE_PAGES.find(p => p.view === view) ?? desktopPage(pathname)
  return (
    <PhoneSubPage title={page.label}>
      <PhonePanel>
        <PhoneListSkeleton />
      </PhonePanel>
    </PhoneSubPage>
  )
}
