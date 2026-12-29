import { describe, expect, it } from 'vitest'

import {
  thoughtFor,
  usedTools,
  workingOn,
  workSteps,
} from '@/features/catalyst/components/agent-page/reply-meta'

describe('reply meta', () => {
  it('says how long the agent thought', () => {
    expect(thoughtFor(null)).toBe('')
    expect(thoughtFor(400)).toBe('Thought for 1s')
    expect(thoughtFor(14_200)).toBe('Thought for 14s')
    expect(thoughtFor(95_000)).toBe('Thought for 1m 35s')
  })

  it('counts tools and adds the first headline', () => {
    expect(usedTools(1)).toBe('Used 1 tool')
    expect(usedTools(4, ['scanned 1,240 citations', 'found 18 cited pages'])).toBe(
      'Used 4 tools · scanned 1,240 citations',
    )
  })

  it('says what the agent is doing right now', () => {
    expect(workingOn([])).toBe('Thinking…')
    expect(workingOn([{ tool: 'get_plan' }])).toBe('Working…')
  })
})

describe('workSteps', () => {
  it('leaves out what the owner already sees as a card', () => {
    const steps = [{ tool: 'get_plan' }, { tool: 'show_shortcut' }, { tool: 'offer_connect' }]
    expect(workSteps(steps)).toEqual([{ tool: 'get_plan' }])
  })
})
