import { ArrowRight, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

interface HomePanelProps {
  title: string
  icon: LucideIcon
  /** The header's "see more": a link, or a button that opens something in place. */
  link: { label: string; href: string } | { label: string; onClick: () => void }
  children: ReactNode
}

const LINK =
  'flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-medium text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

function PanelLink({ link }: { link: HomePanelProps['link'] }): JSX.Element {
  const body = (
    <>
      {link.label} <ArrowRight size={12} strokeWidth={2.2} aria-hidden="true" />
    </>
  )
  if ('href' in link) {
    return (
      <Link href={link.href} className={LINK}>
        {body}
      </Link>
    )
  }
  return (
    <button type="button" onClick={link.onClick} className={LINK}>
      {body}
    </button>
  )
}

/** A titled card on the Agent home with a "see more" link in its header. */
export function HomePanel({ title, icon: Icon, link, children }: HomePanelProps): JSX.Element {
  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-[var(--cat-border)] bg-[var(--cat-content)]/85">
      <header className="flex items-center gap-2 border-b border-[var(--cat-border)] px-4 py-3">
        <Icon size={15} strokeWidth={1.9} aria-hidden="true" className="text-[var(--cat-ink-2)]" />
        <h2 className="flex-1 text-[13.5px] font-semibold text-[var(--cat-ink)]">{title}</h2>
        <PanelLink link={link} />
      </header>
      {children}
    </section>
  )
}

/** The quiet line a panel shows when it has nothing to list. */
export function HomePanelEmpty({ children }: { children: ReactNode }): JSX.Element {
  return <p className="px-4 py-6 text-center text-[12.5px] text-[var(--cat-ink-3)]">{children}</p>
}
