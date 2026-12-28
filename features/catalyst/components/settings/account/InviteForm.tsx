'use client'

import { useState, type FormEvent } from 'react'

import { ApiError } from '@/lib/api/client'

import { FIELD, SOLID_BUTTON } from '../shared/settings-styles'

import { isEmail } from './team-rows'

interface InviteFormProps {
  onInvite: (email: string) => Promise<void>
  onDone: () => void
  busy: boolean
}

/** Invites one teammate by email. */
export function InviteForm({ onInvite, onDone, busy }: InviteFormProps): JSX.Element {
  const [email, setEmail] = useState('')
  const [problem, setProblem] = useState('')

  const onSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault()
    if (!isEmail(email)) {
      setProblem('Enter a valid email address.')
      return
    }
    try {
      await onInvite(email.trim())
      onDone()
    } catch (err) {
      setProblem(err instanceof ApiError ? err.message : 'Could not invite that teammate.')
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="px-5 pb-3">
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          autoFocus
          onChange={e => setEmail(e.target.value)}
          placeholder="teammate@company.com"
          aria-label="Teammate's email"
          className={FIELD}
        />
        <button type="submit" className={`${SOLID_BUTTON} h-9`} disabled={busy}>
          {busy ? 'Sending…' : 'Send invite'}
        </button>
      </div>
      {problem && (
        <p role="alert" className="mt-1.5 text-[12px] text-[#b3261e] dark:text-[#ff8a80]">
          {problem}
        </p>
      )}
    </form>
  )
}
