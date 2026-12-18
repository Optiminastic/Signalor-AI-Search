import { useState } from 'react'

import { deleteFlowErrorMessage } from './delete-flow-error'

const SEND_FAILED = 'Could not send the code. Please try again.'

export interface DeleteCodeFlow {
  /** A code has been emailed; the code step is showing. */
  sent: boolean
  sending: boolean
  error: string
  /** Email a (new) code. Resolves true when it was sent, false when it failed. */
  send: () => Promise<boolean>
  reset: () => void
}

/** The "email me a code" half of an irreversible delete; `requestCode` is the API call. */
export function useDeleteCodeFlow(requestCode: () => Promise<void>): DeleteCodeFlow {
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const send = async (): Promise<boolean> => {
    setSending(true)
    setError('')
    try {
      await requestCode()
      setSent(true)
      return true
    } catch (err) {
      setError(deleteFlowErrorMessage(err, SEND_FAILED))
      return false
    } finally {
      setSending(false)
    }
  }

  const reset = (): void => {
    setSent(false)
    setError('')
  }

  return { sent, sending, error, send, reset }
}
