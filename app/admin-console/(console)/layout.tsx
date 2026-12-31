import type { ReactNode } from 'react'

import { MobileNav, Sidebar } from '@/features/admin/components/Sidebar'
import { api } from '@/features/admin/lib/api'
import type { Me } from '@/features/admin/lib/types'

export default async function ConsoleLayout({
  children,
}: {
  children: ReactNode
}): Promise<ReactNode> {
  // Validates the session on every navigation; an invalid token redirects to /login.
  const me = await api<Me>('/auth/me/')
  const alerts = (me.open_alerts?.critical ?? 0) + (me.open_alerts?.warning ?? 0)
  return (
    <div className="bg-canvas flex h-screen gap-3 overflow-hidden p-3">
      <Sidebar
        staff={me.email || me.username}
        alerts={alerts}
        critical={(me.open_alerts?.critical ?? 0) > 0}
        newLeads={me.new_leads ?? 0}
        newBacklinkRequests={me.new_backlink_requests ?? 0}
      />
      <main className="bg-canvas flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-1 py-2 sm:px-3 lg:px-6 lg:py-5">
          <div className="mx-auto w-full max-w-[1600px]">
            <MobileNav />
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
