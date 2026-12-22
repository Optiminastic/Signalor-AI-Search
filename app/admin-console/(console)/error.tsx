'use client'

import type { ReactNode } from 'react'

export default function ConsoleError({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}): ReactNode {
  return (
    <div className="well bg-card mx-auto mt-16 max-w-md rounded-[32px] p-8 text-center">
      <h2 className="display text-ink text-[24px]">This page could not load</h2>
      <p className="text-ink-3 mt-2 text-[14px]">
        {error.message || 'The backend did not answer.'}
      </p>
      <button type="button" onClick={reset} className="btn btn-solid mt-5">
        Try again
      </button>
    </div>
  )
}
