import { describe, expect, it } from 'vitest'

import {
  agentHrefFrom,
  originFromLocation,
  originFromParams,
  originLabel,
} from '@/features/catalyst/agent-origin'

const none = new URLSearchParams()

describe('originFromLocation', () => {
  it('names the page the owner is on', () => {
    expect(originFromLocation('/dashboard/acme/backlinks', none)).toEqual({ page: 'backlinks' })
  })

  it('treats the brand home as the overview', () => {
    expect(originFromLocation('/dashboard/acme', none)).toEqual({ page: 'overview' })
  })

  it('carries the open prompt from the path or the query', () => {
    expect(originFromLocation('/dashboard/acme/prompt-tracker/42', none)).toEqual({
      page: 'prompt-tracker',
      item: 42,
    })
    const search = new URLSearchParams('prompt=7')
    expect(originFromLocation('/dashboard/acme/prompt-tracker', search)).toEqual({
      page: 'prompt-tracker',
      item: 7,
    })
  })

  it('drops an id on a page that has no items, and ids that are not numbers', () => {
    expect(originFromLocation('/dashboard/acme/backlinks/9', none)).toEqual({ page: 'backlinks' })
    expect(originFromLocation('/dashboard/acme/competitors/abc', none)).toEqual({
      page: 'competitors',
    })
  })

  it('gives nothing for pages the Agent cannot read', () => {
    expect(originFromLocation('/dashboard/acme/agent-mode', none)).toBeNull()
    expect(originFromLocation('/dashboard/acme/integrations', none)).toBeNull()
    expect(originFromLocation('/dashboard', none)).toBeNull()
    expect(originFromLocation('/pricing', none)).toBeNull()
  })
})

describe('the Agent link', () => {
  it('round-trips the origin through the URL', () => {
    const href = agentHrefFrom('/dashboard/acme/agent-mode', { page: 'prompt-tracker', item: 42 })
    expect(href).toBe('/dashboard/acme/agent-mode?from=prompt-tracker&item=42')
    expect(originFromParams(new URLSearchParams(href.split('?')[1]))).toEqual({
      page: 'prompt-tracker',
      item: 42,
    })
  })

  it('is the plain Agent URL when there is no origin', () => {
    expect(agentHrefFrom('/dashboard/acme/agent-mode', null)).toBe('/dashboard/acme/agent-mode')
  })

  it('ignores a page name it does not know', () => {
    expect(originFromParams(new URLSearchParams('from=billing&item=3'))).toBeNull()
    expect(originFromParams(new URLSearchParams('from=__proto__'))).toBeNull()
  })

  it('labels the page as the owner knows it', () => {
    expect(originLabel({ page: 'prompt-tracker' })).toBe('Prompt Tracker')
    expect(originLabel({ page: 'tasks' })).toBe('Actions')
  })
})
