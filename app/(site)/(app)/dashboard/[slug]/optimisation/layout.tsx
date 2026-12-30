import type { Metadata } from 'next'
import type { ReactNode } from 'react'

// Private workspace page - title only; noindex is inherited from the dashboard layout.
export const metadata: Metadata = {
  title: 'Content Studio · signalor.ai',
}

export default function OptimisationLayout({ children }: { children: ReactNode }): JSX.Element {
  return <>{children}</>
}
