import type { ReactNode } from 'react'

/** The white card a phone list sits in. */
export function PhonePanel({ children }: { children: ReactNode }): JSX.Element {
  return (
    <section className="mx-3.5 rounded-[22px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] px-4 py-1">
      {children}
    </section>
  )
}
