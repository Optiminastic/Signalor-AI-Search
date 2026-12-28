'use client'

import { useAccountEmail } from '@/hooks/useAccountSettings'
import { useGoogleLinked } from '@/hooks/useSignIns'
import { Mail } from '@/lib/icons'

import { SettingRow } from '../shared/SettingRow'
import { SettingsCard } from '../shared/SettingsCard'
import { StatusChip } from '../shared/StatusChip'

import { ConnectGoogle } from './ConnectGoogle'

/** The ways into the account. There is no password to manage. */
export function SignInMethodsCard(): JSX.Element {
  const email = useAccountEmail()
  const { data: google } = useGoogleLinked()
  return (
    <SettingsCard title="How you sign in" note="No password needed">
      <ul>
        <SettingRow
          icon={
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src="/logos/google.svg" alt="" className="size-4 shrink-0" />
          }
          title="Google"
          note={google ? email : `Sign in with one click, using ${email || 'this email'}`}
        >
          {google === true && <StatusChip tone="good">On</StatusChip>}
          {google === false && <ConnectGoogle />}
        </SettingRow>
        <SettingRow
          icon={<Mail size={16} className="shrink-0 text-[var(--cat-ink-2)]" />}
          title="Email code"
          note={`A 6-digit code sent to ${email || 'your inbox'}`}
        >
          <StatusChip tone="good">On</StatusChip>
        </SettingRow>
      </ul>
    </SettingsCard>
  )
}
