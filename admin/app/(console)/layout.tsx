import type { ReactNode } from 'react'

import { MobileNav, Sidebar } from '@/components/Sidebar'
import { api } from '@/lib/api'
import type { Me } from '@/lib/types'

export default async function ConsoleLayout({ children }: { children: ReactNode }): Promise<ReactNode> {
  // Validates the session on every navigation; an invalid token redirects to /login.
  const me = await api<Me>('/auth/me/')
  const alerts = (me.open_alerts?.critical ?? 0) + (me.open_alerts?.warning ?? 0)
  return (
    <div className="flex h-screen gap-3 overflow-hidden bg-canvas p-3">
      <Sidebar staff={me.email || me.username} alerts={alerts} critical={(me.open_alerts?.critical ?? 0) > 0} />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">
        <div className="relative min-h-0 flex-1 overflow-y-auto px-1 py-2 sm:px-3 lg:px-6 lg:py-5">
          <div className="mx-auto w-full max-w-[1600px]">
            <MobileNav />
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
