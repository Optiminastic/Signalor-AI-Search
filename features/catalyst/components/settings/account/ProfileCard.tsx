'use client'

import { useEffect, useState } from 'react'

import { useProfile } from '@/hooks/useAccountSettings'
import { useGoogleLinked } from '@/hooks/useSignIns'
import { useSession } from '@/lib/auth-client'

import { OUTLINE_BUTTON } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

import { ProfileForm } from './ProfileForm'

/** What the sign-in already knows: used until the profile has its own. */
function usePerson(): { signInName: string; signInPhoto?: string | null } {
  const { data, refetch } = useSession()
  const { data: google } = useGoogleLinked()
  const user = data?.user
  const nameless = Boolean(user) && !user?.name
  // The browser keeps the session for a few minutes, so a name Google just gave is read again.
  useEffect(() => {
    if (google && nameless) void refetch({ query: { disableCookieCache: true } })
  }, [google, nameless, refetch])
  return { signInName: user?.name ?? '', signInPhoto: user?.image }
}

/** Name, photo and contact details of the signed-in person, with an Edit button. */
export function ProfileCard(): JSX.Element {
  const { data, isError } = useProfile()
  const [editing, setEditing] = useState(false)
  const person = usePerson()
  return (
    <SettingsCard
      title="Your profile"
      note="Who you are on Signalor"
      flush
      action={
        data && !editing ? (
          <button type="button" className={OUTLINE_BUTTON} onClick={() => setEditing(true)}>
            Edit
          </button>
        ) : undefined
      }
    >
      <SettingsState what="profile" isError={isError} ready={Boolean(data)}>
        {data && (
          // A new key drops unsaved changes when the boxes lock again.
          <ProfileForm
            // The name can arrive after the profile, or change once Google is connected.
            key={editing ? 'open' : `locked-${person.signInName}`}
            profile={data}
            {...person}
            editing={editing}
            onClose={() => setEditing(false)}
          />
        )}
      </SettingsState>
    </SettingsCard>
  )
}
