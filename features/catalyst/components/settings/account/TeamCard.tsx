'use client'

import { useState } from 'react'

import { useAccountEmail } from '@/hooks/useAccountSettings'
import { useAgencyMembers } from '@/hooks/useAgencyMembers'
import { useAgencyRole } from '@/hooks/useAgencyRole'

import { OUTLINE_BUTTON, TABLE, TH } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'

import { InviteForm } from './InviteForm'
import { TEAM_SEATS, teamRows, type TeamRow } from './team-rows'
import { TeamMemberRow } from './TeamMemberRow'

interface TeamTableProps {
  rows: TeamRow[]
  busy: boolean
  onRemove: (id: number) => void
}

function TeamTable({ rows, busy, onRemove }: TeamTableProps): JSX.Element {
  const you = useAccountEmail()
  return (
    <table className={TABLE}>
      <thead>
        <tr>
          <th className={TH}>Person</th>
          <th className={TH}>Access</th>
          <th className={TH} aria-label="Remove" />
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <TeamMemberRow
            key={row.email}
            row={row}
            isYou={row.email === you}
            busy={busy}
            onRemove={onRemove}
          />
        ))}
      </tbody>
    </table>
  )
}

interface InviteButtonProps {
  open: boolean
  full: boolean
  disabled: boolean
  onClick: () => void
}

function InviteButton({ open, full, disabled, onClick }: InviteButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={OUTLINE_BUTTON}
      disabled={disabled}
      title={full ? 'Every seat is used. Remove someone to invite another person.' : undefined}
      onClick={onClick}
    >
      {open ? 'Cancel' : 'Invite'}
    </button>
  )
}

/** The agency's people. Only its admins see and change the list. */
export function TeamCard(): JSX.Element | null {
  const { isAdmin, agencyEmail } = useAgencyRole()
  const { members, isLoading, invite, remove, isMutating } = useAgencyMembers(isAdmin)
  const [inviting, setInviting] = useState(false)
  if (!isAdmin || !agencyEmail) return null

  const rows = teamRows(agencyEmail, members)
  const full = rows.length >= TEAM_SEATS
  return (
    <SettingsCard
      title="Team"
      note={isLoading ? 'Loading…' : `${rows.length} of ${TEAM_SEATS} seats used`}
      flush
      action={
        <InviteButton
          open={inviting}
          full={full}
          disabled={full || isLoading}
          onClick={() => setInviting(open => !open)}
        />
      }
    >
      {inviting && !full && (
        <InviteForm onInvite={invite} onDone={() => setInviting(false)} busy={isMutating} />
      )}
      <TeamTable rows={rows} busy={isMutating} onRemove={id => void remove(id)} />
    </SettingsCard>
  )
}
