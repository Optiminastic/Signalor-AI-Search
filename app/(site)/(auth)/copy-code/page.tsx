import type { Metadata } from 'next'

import { CopyCodeCard } from '@/components/auth/copy-code-card'
import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Copy your code',
  description: 'Copy your SignalorAI verification code.',
  path: '/copy-code',
  noindex: true,
})

export default function CopyCodePage(): JSX.Element {
  return <CopyCodeCard />
}
