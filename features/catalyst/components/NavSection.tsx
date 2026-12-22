import type { ReactNode } from 'react'

interface NavSectionProps {
  /** Small caps label above the rows; omitted for the top section. */
  label?: string
  collapsed: boolean
  children: ReactNode
}

/**
 * A labelled run of nav rows. In the collapsed rail the label becomes a short
 * hairline so sections still read as groups without text.
 */
export function NavSection({ label, collapsed, children }: NavSectionProps): JSX.Element {
  return (
    <div className={`flex flex-col gap-0.5 ${collapsed ? 'items-center' : ''}`}>
      {label &&
        (collapsed ? (
          <span aria-hidden className="my-2 h-px w-5 bg-[var(--cat-border)]" />
        ) : (
          <p className="px-2.5 pt-4 pb-1 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--cat-ink-3)] uppercase">
            {label}
          </p>
        ))}
      {children}
    </div>
  )
}
