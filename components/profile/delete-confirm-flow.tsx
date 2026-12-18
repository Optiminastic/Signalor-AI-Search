'use client'

import { useState } from 'react'

import { DeleteCodeStep } from './delete-code-step'
import { DeleteDialog } from './delete-dialog'
import { deleteFlowErrorMessage } from './delete-flow-error'
import { DeleteTypeStep } from './delete-type-step'
import { useDeleteCodeFlow } from './use-delete-code-flow'

const DELETE_FAILED = 'Could not delete. Please try again.'

interface DeleteConfirmFlowProps {
  title: string
  description: string
  /** What must be typed to unlock the code email: a phrase or the brand's name. */
  typeText: string
  copyLabel: string
  /** Where the code is emailed, so the person knows which inbox to open. */
  email: string
  /** The red button's text on the code step, e.g. "Delete my account". */
  confirmLabel: string
  requestCode: () => Promise<void>
  /** Delete for real with the emailed code. Throw to show the reason in the dialog. */
  onDelete: (code: string) => Promise<void>
  onClose: () => void
}

/**
 * The whole irreversible-delete flow in one dialog: type the confirmation, get a
 * code by email, enter it, delete. Every delete in the app goes through this, so
 * they all look and behave the same.
 */
export function DeleteConfirmFlow(props: DeleteConfirmFlowProps): JSX.Element {
  const { title, description, email, confirmLabel, onDelete, onClose } = props
  const codeFlow = useDeleteCodeFlow(props.requestCode)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const handleDelete = async (code: string): Promise<void> => {
    setBusy(true)
    setError('')
    try {
      await onDelete(code)
      onClose()
    } catch (err) {
      setError(deleteFlowErrorMessage(err, DELETE_FAILED))
      setBusy(false)
    }
  }

  return (
    <DeleteDialog title={title} description={description} canClose={!busy} onClose={onClose}>
      {codeFlow.sent ? (
        <DeleteCodeStep
          email={email}
          confirmLabel={confirmLabel}
          busy={busy}
          error={error || codeFlow.error}
          onResend={codeFlow.send}
          onConfirm={code => void handleDelete(code)}
          onCancel={onClose}
        />
      ) : (
        <DeleteTypeStep
          typeText={props.typeText}
          copyLabel={props.copyLabel}
          sending={codeFlow.sending}
          error={codeFlow.error}
          onSendCode={() => void codeFlow.send()}
          onCancel={onClose}
        />
      )}
    </DeleteDialog>
  )
}
