import type { ReactNode } from 'react'

/** The title row of one Settings section. */
export function SettingsHead({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}): JSX.Element {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-[20px] font-bold tracking-tight text-[var(--cat-ink)]">{title}</h2>
        <p className="mt-1 text-[13px] text-[var(--cat-ink-2)]">{description}</p>
      </div>
      {action}
    </div>
  )
}
