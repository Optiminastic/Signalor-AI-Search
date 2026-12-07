import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import localFont from 'next/font/local'
import type { ReactNode } from 'react'

import './globals.css'

// One sans for everything (the reference's custom geometric sans, with Inter as its listed substitute).
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
// Display face for headings and key figures (Copilot Money's Jokker; Space Grotesk is its listed substitute).
const display = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-grotesk', display: 'swap' })
// The SignalorAI wordmark is set in Mona Sans, as in the customer dashboard.
const mona = localFont({ src: './fonts/MonaSans.woff2', variable: '--font-mona', weight: '200 900', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'SignalorAI Admin Console', template: '%s · SignalorAI Admin' },
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: ReactNode }): ReactNode {
  return (
    <html lang="en" className={`${inter.variable} ${mona.variable} ${display.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
