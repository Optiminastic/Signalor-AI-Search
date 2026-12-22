import type { ReactNode } from 'react'

export default function Loading(): ReactNode {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      <div className="bg-track h-8 w-56 rounded-md" />
      <div className="bg-track/60 h-24 rounded-md" />
      <div className="bg-track/40 h-64 rounded-md" />
    </div>
  )
}
