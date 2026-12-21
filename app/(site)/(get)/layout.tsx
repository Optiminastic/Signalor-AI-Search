import { Instrument_Serif } from 'next/font/google'
import type React from 'react'

// The purchase page headline is the one place the site uses a serif.
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-get-serif',
  display: 'swap',
})

export default function GetLayout({ children }: { children: React.ReactNode }): JSX.Element {
  return <div className={`${instrumentSerif.variable} bg-background`}>{children}</div>
}
