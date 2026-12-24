import { describe, expect, it } from 'vitest'

import { agentUnavailableReason } from '@/features/catalyst/agent-access'

describe('agentUnavailableReason', () => {
  it('explains who can use the Agent instead of "Brand not found"', () => {
    const reason = agentUnavailableReason({
      status: 404,
      message: 'Brand not found.',
      viewing: false,
    })
    expect(reason).toContain('owner')
    expect(reason).toContain('admin')
    expect(reason).not.toContain('not found')
  })

  it('tells staff the customer has not started the Agent', () => {
    const reason = agentUnavailableReason({
      status: 404,
      message: 'Program not found.',
      viewing: true,
    })
    expect(reason).toContain('has not started the Agent')
  })

  it('passes on any other refusal as the API worded it', () => {
    const message = 'The Growth Agent is available on the Pro and Max plans.'
    expect(agentUnavailableReason({ status: 403, message, viewing: false })).toBe(message)
    expect(agentUnavailableReason({ status: null, message: 'Offline', viewing: true })).toBe(
      'Offline',
    )
  })
})
