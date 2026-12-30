import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

import './admin.css'

// One sans for everything (the reference's custom geometric sans, with Inter as its listed substitute).
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
// Display face for headings and key figures (Copilot Money's Jokker; Space Grotesk is its listed substitute).
const display = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-grotesk',
  display: 'swap',
})
// The Signalor.ai wordmark is set in Mona Sans, as in the customer dashboard.
const mona = localFont({
  src: '../fonts/MonaSans.woff2',
  variable: '--font-mona',
  weight: '200 900',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Signalor.ai Admin Console', template: '%s · Signalor.ai Admin' },
  robots: { index: false, follow: false },
}

// Served at the root of admin.signalor.ai: middleware rewrites that host's paths to
// /admin-console, and signalor.ai never serves them. The document shell is the shared
// root layout's; this wrapper carries the console's fonts (.admin-root in admin.css).
export default function AdminConsoleLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <div className={`admin-root font-sans ${inter.variable} ${mona.variable} ${display.variable}`}>
      {children}
    </div>
  )
}
