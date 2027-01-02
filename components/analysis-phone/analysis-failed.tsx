import Link from 'next/link'

import { AlertTriangle } from '@/lib/icons'
import { routes } from '@/lib/routes'

/** The analysis stopped before it was complete. */
export function AnalysisFailed(): JSX.Element {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#fcfcfb] px-6 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-amber-100 text-amber-700">
        <AlertTriangle className="size-7" aria-hidden />
      </span>
      <h1 className="text-foreground mt-5 text-[22px] font-semibold tracking-tight">
        The analysis didn&apos;t finish
      </h1>
      <p className="mt-2 max-w-[300px] text-[15px] leading-snug text-neutral-600">
        Something went wrong on our side. Your brand is saved, so you can start it again from the
        dashboard.
      </p>
      <Link
        href={routes.dashboard}
        className="auth-cta-btn mt-6 flex h-[50px] w-full max-w-[340px] items-center justify-center rounded-[14px] text-[17px] font-semibold text-white"
      >
        Open the dashboard
      </Link>
    </main>
  )
}
