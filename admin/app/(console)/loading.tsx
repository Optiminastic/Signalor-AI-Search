import type { ReactNode } from 'react'

export default function Loading(): ReactNode {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 rounded-md bg-track" />
      <div className="h-24 rounded-md bg-track/60" />
      <div className="h-64 rounded-md bg-track/40" />
    </div>
  )
}
