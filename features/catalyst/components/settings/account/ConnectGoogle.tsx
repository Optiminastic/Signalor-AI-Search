'use client'

import { useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { connectGoogle } from '@/services/auth.service'

import { OUTLINE_BUTTON } from '../shared/settings-styles'

import { googleProblem } from './google-problem'

/** Links Google to this account, then comes back to this page. */
export function ConnectGoogle(): JSX.Element {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const code = useSearchParams().get('error')
  const problem = failed || googleProblem(code)

  const onClick = async (): Promise<void> => {
    setBusy(true)
    const result = await connectGoogle('/settings/account')
    // When it works the browser is already on its way to Google.
    if (!result.ok) {
      setFailed(result.error ?? googleProblem('unknown'))
      setBusy(false)
    }
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <button type="button" className={OUTLINE_BUTTON} disabled={busy} onClick={onClick}>
        {busy ? 'Opening Google…' : 'Connect Google'}
      </button>
      {problem && (
        <span
          role="alert"
          className="max-w-[220px] text-right text-[12px] text-[#b3261e] dark:text-[#ff8a80]"
        >
          {problem}
        </span>
      )}
    </span>
  )
}
