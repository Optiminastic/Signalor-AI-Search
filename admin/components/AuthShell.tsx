import { History, KeyRound, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'

import { BrandLogo } from '@/components/Sidebar'

const POINTS = [
  { icon: ShieldCheck, title: 'Staff only', body: 'Access is by invitation from an admin.' },
  { icon: History, title: 'Everything is recorded', body: 'Sign-ins, views of customer data and every change go to the audit log.' },
  { icon: KeyRound, title: 'Sessions end on their own', body: 'You are signed out after 12 hours, or as soon as your access is removed.' },
]

/** Two-column frame for sign-in and invite pages: context on the left, the form card on the right. */
export function AuthShell({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: ReactNode; children: ReactNode }): ReactNode {
  return (
    <main className="min-h-screen bg-canvas px-4 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto grid w-full max-w-[1120px] items-center gap-8 lg:min-h-[calc(100vh-48px)] lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16">
        <section className="cat-rise flex flex-col gap-8 pt-2 lg:py-10">
          <div className="-mx-2"><BrandLogo /></div>
          <div>
            <p className="eyebrow text-ink-3">{eyebrow}</p>
            <h1 className="display mt-3 text-[44px] leading-[1.05] text-ink sm:text-[64px]">{title}</h1>
            <div className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">{intro}</div>
          </div>
          <ul className="hidden max-w-[480px] gap-5 lg:grid">
            {POINTS.map(({ icon: Icon, title: t, body }) => (
              <li key={t} className="flex gap-3.5">
                <span className="well grid size-10 flex-none place-items-center rounded-[14px] bg-card text-primary">
                  <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-ink">{t}</span>
                  <span className="mt-0.5 block text-[13px] text-ink-2">{body}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="well cat-rise w-full rounded-[40px] bg-card p-7 sm:p-9">{children}</section>
      </div>
    </main>
  )
}
