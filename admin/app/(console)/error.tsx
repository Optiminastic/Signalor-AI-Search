'use client'

import type { ReactNode } from 'react'

export default function ConsoleError({ error, reset }: { error: Error; reset: () => void }): ReactNode {
  return (
    <div className="mx-auto mt-16 max-w-md well rounded-[32px] bg-card p-8 text-center">
      <h2 className="display text-[24px] text-ink">This page could not load</h2>
      <p className="mt-2 text-[14px] text-ink-3">{error.message || 'The backend did not answer.'}</p>
      <button type="button" onClick={reset} className="btn btn-solid mt-5">
        Try again
      </button>
    </div>
  )
}
