import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Private workspace page - title only; noindex is inherited from the dashboard layout.
export const metadata: Metadata = {
  title: 'Brand Settings · signalor.ai',
}

export default function BrandSettingsLayout({ children }: { children: ReactNode }): JSX.Element {
  return <>{children}</>
}
