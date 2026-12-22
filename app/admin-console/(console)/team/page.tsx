import type { ReactNode } from 'react'

import { ConfirmAction } from '@/features/admin/components/ConfirmAction'
import { InviteForm } from '@/features/admin/components/InviteForm'
import {
  Card,
  CardHead,
  Empty,
  Notice,
  PageHeader,
  Pill,
  TableCard,
  td,
  th,
  tr,
} from '@/features/admin/components/ui'
import { removeMemberAction, revokeInviteAction } from '@/features/admin/lib/actions'
import { api } from '@/features/admin/lib/api'
import { fmtDate, fmtRelative } from '@/features/admin/lib/format'
import type { Team, TeamMember } from '@/features/admin/lib/types'

export const metadata = { title: 'Team & access' }
export const dynamic = 'force-dynamic'

function Initial({ m }: { m: TeamMember }): ReactNode {
  return (
    <span
      aria-hidden="true"
      className="bg-mist text-ink grid size-8 flex-none place-items-center rounded-full text-[13px] font-semibold uppercase"
    >
      {(m.name || m.username || '?').charAt(0)}
    </span>
  )
}

export default async function TeamPage(): Promise<ReactNode> {
  const team = await api<Team>('/team/')
  const admins = team.members.filter(m => m.role === 'admin' && m.active).length
  return (
    <div className="cat-rise space-y-5">
      <PageHeader
        title="Team & access"
        sub={`${team.members.length} ${team.members.length === 1 ? 'person has' : 'people have'} console access · ${admins} admin${admins === 1 ? '' : 's'}`}
      />

      {team.can_manage ? (
        <Card>
          <CardHead title="Invite someone" />
          <InviteForm ttlDays={team.invite_ttl_days} />
        </Card>
      ) : (
        <Notice tone="info">
          Only admins can invite people or remove access. Ask an admin if someone needs to be added.
        </Notice>
      )}

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead title="People with access" />
        </div>
        <TableCard minWidth="min-w-[640px]" flush>
          <thead>
            <tr>
              <th className={th}>Person</th>
              <th className={th}>Role</th>
              <th className={th}>Joined</th>
              <th className={th}>Last sign-in</th>
              {team.can_manage ? (
                <th className={`${th} text-right`}>
                  <span className="sr-only">Actions</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {team.members.map(m => (
              <tr key={m.id} className={tr}>
                <td className={`${td} max-w-[320px]`}>
                  <div className="flex items-center gap-2.5">
                    <Initial m={m} />
                    <div className="min-w-0">
                      <div className="text-ink truncate font-medium">
                        {m.name || m.username}
                        {m.id === team.me ? (
                          <span className="text-ink-3 ml-1.5 text-[12px] font-normal">(you)</span>
                        ) : null}
                      </div>
                      <div className="text-ink-3 truncate text-[12px]">{m.email || m.username}</div>
                    </div>
                  </div>
                </td>
                <td className={td}>
                  <span className="flex items-center gap-1.5">
                    <Pill tone={m.role === 'admin' ? 'brand' : 'neutral'}>
                      {m.role === 'admin' ? 'Admin' : 'Staff'}
                    </Pill>
                    {!m.active ? <Pill tone="bad">Deactivated</Pill> : null}
                  </span>
                </td>
                <td className={`${td} text-ink-2 whitespace-nowrap`}>{fmtDate(m.joined_at)}</td>
                <td className={`${td} text-ink-2 whitespace-nowrap`}>
                  {m.last_login_at ? fmtRelative(m.last_login_at) : 'Never'}
                </td>
                {team.can_manage ? (
                  <td className={`${td} text-right`}>
                    {m.id !== team.me ? (
                      <ConfirmAction
                        trigger="Remove access"
                        title={`Remove ${m.name || m.username}?`}
                        consequence="They are signed out of the console straight away and can't sign in again. Their account and audit history are kept; invite them again to restore access."
                        confirmLabel="Remove access"
                        action={removeMemberAction.bind(null, m.id)}
                        label={`Remove console access for ${m.email || m.username}`}
                      />
                    ) : null}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </TableCard>
      </Card>

      <Card className="!p-0">
        <div className="px-3 pt-3">
          <CardHead
            title="Pending invites"
            action={team.invites.length ? `${team.invites.length}` : undefined}
          />
        </div>
        {team.invites.length === 0 ? (
          <div className="px-3 pb-3">
            <Empty>No open invites.</Empty>
          </div>
        ) : (
          <TableCard minWidth="min-w-[640px]" flush>
            <thead>
              <tr>
                <th className={th}>Email</th>
                <th className={th}>Role</th>
                <th className={th}>Invited by</th>
                <th className={th}>Expires</th>
                {team.can_manage ? (
                  <th className={`${th} text-right`}>
                    <span className="sr-only">Actions</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {team.invites.map(i => (
                <tr key={i.id} className={tr}>
                  <td className={`${td} max-w-[280px] truncate font-medium`}>{i.email}</td>
                  <td className={td}>
                    <Pill tone={i.role === 'admin' ? 'brand' : 'neutral'}>
                      {i.role === 'admin' ? 'Admin' : 'Staff'}
                    </Pill>
                  </td>
                  <td className={`${td} text-ink-2 max-w-[220px] truncate`}>{i.invited_by}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    {i.status === 'expired' ? (
                      <Pill tone="warn">Expired</Pill>
                    ) : (
                      <span className="text-ink-2">{fmtDate(i.expires_at)}</span>
                    )}
                  </td>
                  {team.can_manage ? (
                    <td className={`${td} text-right`}>
                      {i.status === 'pending' ? (
                        <ConfirmAction
                          trigger="Cancel"
                          title={`Cancel the invite for ${i.email}?`}
                          consequence="The link stops working at once. You can send a new invite later."
                          confirmLabel="Cancel invite"
                          action={revokeInviteAction.bind(null, i.id)}
                          label={`Cancel invite for ${i.email}`}
                        />
                      ) : (
                        <span className="text-ink-3 text-[12px]">Send a new invite</span>
                      )}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </TableCard>
        )}
      </Card>
    </div>
  )
}
