import type { Metadata } from 'next'

import { GetLanding } from '@/features/get/components/GetLanding'
import { GET_PAGE_DESCRIPTION, GET_PAGE_KEYWORDS, GET_PAGE_TITLE } from '@/features/get/constants'
import { buildMetadata } from '@/features/site/lib/seo'

// The same page as the home page, kept for ads. Search engines are pointed at the home
// page, so the two never compete.
export const metadata: Metadata = buildMetadata({
  title: GET_PAGE_TITLE,
  description: GET_PAGE_DESCRIPTION,
  keywords: GET_PAGE_KEYWORDS,
  path: '/',
})

export default function GetPage(): JSX.Element {
  return <GetLanding />
}
