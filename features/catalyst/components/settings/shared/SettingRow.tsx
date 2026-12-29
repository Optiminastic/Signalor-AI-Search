import type { ReactNode } from 'react'

interface SettingRowProps {
  icon?: ReactNode
  title: string
  note: string
  children?: ReactNode
}

/** One line of a Settings list: what it is, a short note, and its control or status. */
export function SettingRow({ icon, title, note, children }: SettingRowProps): JSX.Element {
  return (
    <li className="flex items-center justify-between gap-3 border-t border-[var(--cat-border-soft)] py-2.5 first:border-t-0 first:pt-0 last:pb-0">
      <span className="flex min-w-0 items-center gap-2.5">
        {icon}
        <span className="min-w-0">
          <span className="block text-[13px] font-medium text-[var(--cat-ink)]">{title}</span>
          <span className="block text-[12px] text-[var(--cat-ink-3)]">{note}</span>
        </span>
      </span>
      {children && <span className="flex shrink-0 items-center gap-2">{children}</span>}
    </li>
  )
}
