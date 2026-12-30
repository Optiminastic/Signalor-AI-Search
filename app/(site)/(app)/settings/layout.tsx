import type { Metadata } from 'next'

import { buildMetadata } from '@/features/site/lib/seo'

export const metadata: Metadata = buildMetadata({
  title: 'Settings',
  description: 'Manage your signalor.ai account and integrations.',
  noindex: true,
})

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children
}
