'use client'

import { useAccountEmail, useEmailChoices, useSetEmailChoice } from '@/hooks/useAccountSettings'
import type { EmailChoice, EmailKind } from '@/lib/api/account-settings'
import { formatShortDate } from '@/lib/format'

import { SettingRow } from '../shared/SettingRow'
import { SettingsCard } from '../shared/SettingsCard'
import { SettingsState } from '../shared/SettingsState'

const WORDS: Record<EmailKind, { title: string; note: string }> = {
  weekly_report: {
    title: 'Weekly report',
    note: 'Your AI visibility and what changed, once a week',
  },
  analysis_finished: {
    title: 'Analysis finished',
    note: 'When a scheduled analysis has new results',
  },
}

function Switch({ label, on, onChange }: SwitchProps): JSX.Element {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-[#17784c]' : 'bg-[var(--cat-control-border)]'}`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`}
      />
    </button>
  )
}

interface SwitchProps {
  label: string
  on: boolean
  onChange: (on: boolean) => void
}

function noteFor(choice: EmailChoice): string {
  const { note } = WORDS[choice.kind]
  return choice.last_sent_at ? `${note}. Last sent ${formatShortDate(choice.last_sent_at)}` : note
}

/** The report emails, each with a switch. Sign-in codes and receipts always arrive. */
export function EmailsCard(): JSX.Element {
  const email = useAccountEmail()
  const { data, isError } = useEmailChoices()
  const save = useSetEmailChoice()
  /** Shows the new position at once; it goes back if saving fails. */
  const shown = (c: EmailChoice): boolean =>
    save.isPending && save.variables.kind === c.kind ? save.variables.enabled : c.enabled
  return (
    <SettingsCard title="Emails you get" note={email ? `Sent to ${email}` : undefined} flush>
      <SettingsState what="email choices" isError={isError} ready={Boolean(data)}>
        <ul className="px-5 pb-3">
          {data?.map(c => (
            <SettingRow key={c.kind} title={WORDS[c.kind].title} note={noteFor(c)}>
              <Switch
                label={WORDS[c.kind].title}
                on={shown(c)}
                onChange={enabled => save.mutate({ kind: c.kind, enabled })}
              />
            </SettingRow>
          ))}
        </ul>
        <p
          role={save.isError ? 'alert' : undefined}
          className="px-5 pb-4 text-[12px] text-[var(--cat-ink-3)]"
        >
          {save.isError
            ? `Not saved. ${save.error.message}`
            : 'Sign-in codes and payment emails are always sent.'}
        </p>
      </SettingsState>
    </SettingsCard>
  )
}
