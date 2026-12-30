import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import '../admin-console/admin.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })

export const metadata: Metadata = {
  title: 'Work request · Signalor.ai',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

// Outside app/(site) on purpose: none of the site's analytics, session recording or
// cookie banner load here, because the page holds a vendor's private link.
export default function VendorRequestLayout({ children }: { children: ReactNode }): ReactNode {
  return <div className={`admin-root min-h-screen font-sans ${inter.variable}`}>{children}</div>
}
