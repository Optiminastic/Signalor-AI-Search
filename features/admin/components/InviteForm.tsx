'use client'

import { Check, Copy, Send } from 'lucide-react'
import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react'

import { inviteAction, type InviteState } from '@/features/admin/lib/actions'

export function InviteForm({ ttlDays }: { ttlDays: number }): ReactNode {
  const [state, action, pending] = useActionState<InviteState, FormData>(inviteAction, {
    error: null,
  })
  const [copied, setCopied] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  useEffect(() => {
    if (state.ok) {
      form.current?.reset()
      setCopied(false)
    }
  }, [state])

  async function copy(): Promise<void> {
    if (!state.link) return
    await navigator.clipboard.writeText(state.link)
    setCopied(true)
  }

  return (
    <div className="space-y-4">
      <form ref={form} action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor="invite-email" className="text-ink mb-1.5 block text-[13px] font-medium">
            Email
          </label>
          <input
            id="invite-email"
            name="email"
            type="email"
            required
            autoComplete="off"
            placeholder="name@optiminastic.com"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="invite-role" className="text-ink mb-1.5 block text-[13px] font-medium">
            Role
          </label>
          <select
            id="invite-role"
            name="role"
            defaultValue="staff"
            className="field w-full sm:w-[190px]"
          >
            <option value="staff">Staff</option>
            <option value="admin">Admin (can invite)</option>
          </select>
        </div>
        <button type="submit" disabled={pending} className="btn btn-solid justify-center">
          <Send size={14} strokeWidth={1.8} aria-hidden="true" />
          {pending ? 'Sending…' : 'Send invite'}
        </button>
      </form>
      <p className="text-ink-3 text-[12px]">
        Staff can use every page and action. Admins can also invite people and remove access. Links
        work once and expire after {ttlDays} days.
      </p>
      {state.error ? (
        <p role="alert" className="text-danger text-[13px]">
          {state.error}
        </p>
      ) : null}
      {state.ok && state.link ? (
        <div role="status" className="bg-primary-soft rounded-[18px] p-4">
          <p className="text-primary-ink text-[13px] font-medium">
            {state.emailed
              ? `Invite emailed to ${state.email}.`
              : `Invite created for ${state.email}. Email isn’t set up here, so send them this link yourself.`}
          </p>
          <p className="text-ink-2 mt-1 text-[12px]">
            This is the only time the link is shown. Anyone with it can create the account, so share
            it privately.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              readOnly
              value={state.link}
              aria-label="Invite link"
              onFocus={e => e.currentTarget.select()}
              className="field min-w-0 flex-1 font-mono text-[12px]"
            />
            <button type="button" onClick={copy} className="btn justify-center">
              {copied ? (
                <Check size={14} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
