import { describe, expect, it } from 'vitest'

import { ApiError } from '@/lib/api/client'

import { deleteFlowErrorMessage } from './delete-flow-error'

const FALLBACK = 'Could not delete.'

describe('deleteFlowErrorMessage', () => {
  it("shows the backend's reason for a wrong code", () => {
    const err = new ApiError('Bad Request', 400, {
      detail: 'That code is wrong or has expired. Request a new one.',
      code: 'delete_code_invalid',
    })
    expect(deleteFlowErrorMessage(err, FALLBACK)).toBe(
      'That code is wrong or has expired. Request a new one.',
    )
  })

  it('falls back to the error field, then the status message, then the default', () => {
    expect(deleteFlowErrorMessage(new ApiError('x', 400, { error: 'Nope.' }), FALLBACK)).toBe(
      'Nope.',
    )
    expect(deleteFlowErrorMessage(new ApiError('Server error', 500, {}), FALLBACK)).toBe(
      'Server error',
    )
    expect(deleteFlowErrorMessage(new Error('boom'), FALLBACK)).toBe(FALLBACK)
    expect(deleteFlowErrorMessage('weird', FALLBACK)).toBe(FALLBACK)
  })
})
