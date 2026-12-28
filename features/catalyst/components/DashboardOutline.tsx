'use client'

import type { ReactNode } from 'react'

import { Bone } from '@/features/catalyst/components/Bone'
import { useUiStore } from '@/stores/useUiStore'

const MENU = ['w-20', 'w-24', 'w-20', 'w-28', 'w-16', 'w-24', 'w-20', 'w-24']

/** The sidebar's outline, at the width the person left it. */
function MenuOutline(): JSX.Element {
  const collapsed = useUiStore(s => s.collapsed)
  return (
    <div
      className={`hidden flex-none flex-col gap-5 pt-4 pb-3 lg:flex ${collapsed ? 'w-[60px] px-[11px]' : 'w-[248px] px-3'}`}
    >
      <Bone onPage className={`h-9 rounded-lg ${collapsed ? 'w-9' : 'w-full'}`} />
      <div className="flex flex-col gap-1">
        {MENU.map((width, i) => (
          <span key={i} className="flex h-9 items-center gap-2.5 px-2">
            <Bone onPage className="size-[18px]" />
            {!collapsed && <Bone onPage className={`h-3 ${width}`} />}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Dashboard frame for the very first load, laid out like CatalystShell, so nothing moves. */
export function DashboardOutline({ children }: { children: ReactNode }): JSX.Element {
  return (
    <>
      <p role="status" className="sr-only">
        Loading your dashboard
      </p>
      {/* inert: the links in here lead nowhere until the brand is known. */}
      <div
        inert
        className="flex h-screen w-full gap-2 overflow-hidden p-2"
        style={{ background: 'var(--cat-canvas)', fontFamily: 'var(--font-boardui), sans-serif' }}
      >
        <MenuOutline />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-3.5 pt-3.5 pb-3.5">
          <div className="flex shrink-0 items-center gap-3 border-b border-[var(--cat-border)] pb-3">
            <Bone onPage className="h-[34px] w-64 shrink rounded-lg" />
            <Bone onPage className="ml-auto h-[34px] w-40 rounded-lg" />
          </div>
          <div className="mt-3 min-h-0 flex-1 overflow-hidden">{children}</div>
        </div>
      </div>
    </>
  )
}
