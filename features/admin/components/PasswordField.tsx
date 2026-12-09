'use client'

import { Eye, EyeOff } from 'lucide-react'
import { useState, type KeyboardEvent, type ReactNode } from 'react'

/** Password input with a show/hide toggle and a Caps Lock warning. */
export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  minLength,
  hint,
}: {
  id: string
  name: string
  label: string
  autoComplete: string
  minLength?: number
  hint?: string
}): ReactNode {
  const [shown, setShown] = useState(false)
  const [caps, setCaps] = useState(false)
  const track = (e: KeyboardEvent<HTMLInputElement>): void =>
    setCaps(e.getModifierState('CapsLock'))
  return (
    <div>
      <label htmlFor={id} className="text-ink mb-1.5 block text-[13px] font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={shown ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          onKeyDown={track}
          onKeyUp={track}
          onBlur={() => setCaps(false)}
          aria-describedby={hint || caps ? `${id}-note` : undefined}
          className="field h-[44px] px-4 pr-12 text-[14px]"
        />
        <button
          type="button"
          onClick={() => setShown(s => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          className="text-ink-3 hover:bg-mist hover:text-ink absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full transition-colors"
        >
          {shown ? (
            <EyeOff size={16} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <Eye size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
      </div>
      {caps || hint ? (
        <p
          id={`${id}-note`}
          className={`mt-1.5 text-[12px] ${caps ? 'text-warning font-medium' : 'text-ink-3'}`}
        >
          {caps ? 'Caps Lock is on.' : hint}
        </p>
      ) : null}
    </div>
  )
}
