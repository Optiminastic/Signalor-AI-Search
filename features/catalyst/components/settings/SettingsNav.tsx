'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { SETTINGS_TABS } from './settings-tabs'

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Settings menu: a column on wide screens, one scrolling row on phones. */
export function SettingsNav({ email }: { email?: string }): JSX.Element {
  const pathname = usePathname() ?? ''
  return (
    <aside className="lg:sticky lg:top-20 lg:self-start">
      <h1 className="mb-4 px-2.5 text-[22px] font-bold tracking-tight text-[var(--cat-ink)]">
        Settings
      </h1>
      <nav
        aria-label="Settings sections"
        className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible"
      >
        {SETTINGS_TABS.map(({ label, href, Icon }) => {
          const active = isActive(pathname, href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-[var(--cat-card)] text-[var(--cat-ink)] shadow-[0_0_0_1px_var(--cat-card-border)]'
                  : 'text-[var(--cat-ink-2)] hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>
      {email && (
        <p className="mt-4 hidden border-t border-[var(--cat-border)] px-2.5 pt-4 text-[12px] break-all text-[var(--cat-ink-3)] lg:block">
          Signed in as {email}
        </p>
      )}
    </aside>
  )
}
