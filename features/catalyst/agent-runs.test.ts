import { describe, expect, it } from 'vitest'

import {
  anyActive,
  failureText,
  formatCost,
  runHeadline,
  stepSentence,
  stopReasonText,
} from '@/features/catalyst/agent-runs'
import type { AgentRun, AgentRunStep } from '@/lib/api/agent-mode-runs'

function run(overrides: Partial<AgentRun> = {}): AgentRun {
  return {
    id: 1,
    routineKey: 'weekly_content_review',
    routineTitle: 'Weekly content review',
    trigger: 'schedule',
    status: 'succeeded',
    stopReason: 'finished',
    summary: '',
    steps: 4,
    costUsd: 0.04,
    addedTaskIds: [],
    error: '',
    createdAt: '2026-12-14T09:00:00Z',
    startedAt: null,
    finishedAt: null,
    ...overrides,
  }
}

function step(overrides: Partial<AgentRunStep> = {}): AgentRunStep {
  return {
    index: 0,
    tool: 'get_plan',
    kind: 'read',
    arguments: {},
    verdict: 'ran',
    failure: '',
    resultPreview: '{}',
    durationMs: 10,
    ...overrides,
  }
}

describe('runHeadline', () => {
  it('says how many tasks a finished run added', () => {
    expect(runHeadline(run({ addedTaskIds: [4, 5] }))).toBe('Added 2 tasks to your calendar.')
    expect(runHeadline(run({ addedTaskIds: [4] }))).toBe('Added 1 task to your calendar.')
    expect(runHeadline(run())).toBe('No new tasks needed this time.')
  })

  it('explains working, failed and unconfirmed runs', () => {
    expect(runHeadline(run({ status: 'running' }))).toContain('Reading')
    expect(runHeadline(run({ status: 'failed', error: 'Boom.' }))).toBe('Boom.')
    expect(runHeadline(run({ status: 'needs_review' }))).toContain('couldn’t be confirmed')
  })

  it('knows when any run is still working', () => {
    expect(anyActive([run(), run({ status: 'queued' })])).toBe(true)
    expect(anyActive([run(), run({ status: 'failed' })])).toBe(false)
  })
})

describe('steps in plain words', () => {
  it('names known tools and the task a run added', () => {
    expect(stepSentence(step())).toBe('Read this month’s plan')
    const added = step({ tool: 'add_calendar_task', arguments: { title: 'Answer page: GEO' } })
    expect(stepSentence(added)).toBe('Added a task: Answer page: GEO')
  })

  it('shows refusals and failures with the reason the agent got back', () => {
    expect(stepSentence(step({ tool: 'pause_program', verdict: 'refused' }))).toBe(
      'Not allowed: pause program',
    )
    const full = step({
      tool: 'add_calendar_task',
      verdict: 'failed',
      failure: 'limit',
      resultPreview: '{"error": "That week is full.", "failure": "limit"}',
    })
    expect(stepSentence(full)).toBe('Added a task (refused: That week is full.)')
  })

  it('falls back to the failure kind when the stored result is cut off', () => {
    expect(failureText(step({ failure: 'not_found', resultPreview: '{"error": "Unkn' }))).toBe(
      'not found',
    )
  })
})

describe('formatting', () => {
  it('formats cost for people', () => {
    expect(formatCost(0)).toBe('$0')
    expect(formatCost(0.004)).toBe('<$0.01')
    expect(formatCost(0.237)).toBe('$0.24')
  })

  it('explains why a run stopped, and nothing when it just finished', () => {
    expect(stopReasonText(run({ stopReason: 'cost' }))).toContain('spending limit')
    expect(stopReasonText(run())).toBe('')
  })
})
