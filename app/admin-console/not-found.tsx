import Link from 'next/link'
import type { ReactNode } from 'react'

export default function ConsoleNotFound(): ReactNode {
  return (
    <main className="bg-canvas grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="eyebrow text-ink-3">Not found</p>
        <h1 className="display text-ink mt-3 text-[40px] leading-[1.05]">
          This page doesn&apos;t exist
        </h1>
        <p className="text-ink-2 mt-3 text-[15px]">
          Check the address, or go back to the overview.
        </p>
        <Link
          href="/"
          className="bg-ink mt-6 inline-flex h-10 items-center rounded-full px-5 text-[14px] font-medium text-white"
        >
          Back to overview
        </Link>
      </div>
    </main>
  )
}
