import localFont from 'next/font/local'
import type React from 'react'

import { cn } from '@/lib/utils'

// Mona Sans (GitHub) as the global sans font — variable weight 200–900.
const monaSans = localFont({
  src: './fonts/MonaSans.woff2',
  variable: '--font-inter',
  display: 'swap',
  weight: '200 900',
  preload: true,
})

/**
 * The one root layout, shared by the customer site (signalor.ai) and the staff
 * console (admin.signalor.ai). It is only the document shell: the site's styles,
 * trackers, metadata and providers live in app/(site)/layout.tsx, and the console's
 * in app/admin-console/layout.tsx, so neither loads the other's.
 */
export default function RootLayout({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <html lang="en" className={cn('antialiased', monaSans.variable, 'font-sans')}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
