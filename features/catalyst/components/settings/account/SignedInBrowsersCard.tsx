'use client'

import { useSignIns, useSignOutBrowser, type SignIn } from '@/hooks/useSignIns'
import { formatShortDate } from '@/lib/format'
import { Monitor, Smartphone } from '@/lib/icons'

import { SettingRow } from '../shared/SettingRow'
import { OUTLINE_BUTTON } from '../shared/settings-styles'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'
import { StatusChip } from '../shared/StatusChip'

import { browserName, isPhone } from './browser-name'

interface BrowserRowProps {
  signIn: SignIn
  busy: boolean
  onSignOut: (token: string) => void
}

function BrowserRow({ signIn, busy, onSignOut }: BrowserRowProps): JSX.Element {
  const Icon = isPhone(signIn.userAgent) ? Smartphone : Monitor
  const since = `Signed in ${formatShortDate(signIn.signedInAt.toISOString())}`
  const used = `last used ${formatShortDate(signIn.lastUsedAt.toISOString())}`
  return (
    <SettingRow
      icon={<Icon size={16} className="shrink-0 text-[var(--cat-ink-2)]" />}
      title={browserName(signIn.userAgent)}
      note={signIn.isCurrent ? since : `${since}, ${used}`}
    >
      {signIn.isCurrent ? (
        <StatusChip tone="good">This browser</StatusChip>
      ) : (
        <button
          type="button"
          className={OUTLINE_BUTTON}
          disabled={busy}
          onClick={() => onSignOut(signIn.token)}
        >
          Sign out
        </button>
      )}
    </SettingRow>
  )
}

function SignOutResult({ done, problem }: { done: boolean; problem: string }): JSX.Element | null {
  if (!done && !problem) return null
  return (
    <p
      role="status"
      className={`px-5 pb-4 text-[12px] ${problem ? 'text-[#b3261e] dark:text-[#ff8a80]' : 'text-[var(--cat-ink-3)]'}`}
    >
      {problem || 'Signed out. It can take up to 5 minutes to reach an open page.'}
    </p>
  )
}

/** Every browser that can open the account, with a way to sign the others out. */
export function SignedInBrowsersCard(): JSX.Element {
  const { data, isError } = useSignIns()
  const signOut = useSignOutBrowser()
  const others = (data?.length ?? 0) > 1
  return (
    <SettingsCard
      title="Where you are signed in"
      note="Every browser with access to your account"
      flush
      action={
        others ? (
          <button
            type="button"
            className={OUTLINE_BUTTON}
            disabled={signOut.isPending}
            onClick={() => signOut.mutate(null)}
          >
            Sign out all others
          </button>
        ) : undefined
      }
    >
      <SettingsState what="signed-in browsers" isError={isError} ready={Boolean(data)}>
        <ul className="max-h-[320px] overflow-y-auto px-5 pb-4">
          {data?.map(s => (
            <BrowserRow
              key={s.token}
              signIn={s}
              busy={signOut.isPending}
              onSignOut={signOut.mutate}
            />
          ))}
        </ul>
        <SignOutResult done={signOut.isSuccess} problem={signOut.error?.message ?? ''} />
      </SettingsState>
    </SettingsCard>
  )
}
