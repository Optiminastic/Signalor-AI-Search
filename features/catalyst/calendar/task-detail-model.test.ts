import { describe, expect, it } from 'vitest'

import {
  agentHeadline,
  currentStage,
  stagesFromStatus,
} from '@/features/catalyst/calendar/task-detail-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'

function task(status: string, channel = 'outreach_email', working = false): CalendarTask {
  return {
    id: 1,
    title: 'Get listed on asana.com',
    status,
    channel,
    tactic: '',
    target: '',
    targetUrl: '',
    rationale: '',
    scheduledFor: '2026-12-14',
    week: 1,
    working,
  }
}

const states = (t: CalendarTask): string[] => stagesFromStatus(t).stages.map(s => s.state)

describe('stages from status (no live flow)', () => {
  it('puts a planned task at its first stage, named like the backend', () => {
    const { stages, note } = stagesFromStatus(task('planned'))
    expect(stages.map(s => s.label)).toEqual([
      'Planned',
      'Writing the draft',
      'Your approval',
      'Sending',
      'Sent',
    ])
    expect(states(task('planned'))).toEqual([
      'current',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ])
    expect(note).toMatch(/Scheduled/)
  })

  it('follows the task through approval, completion and failure', () => {
    expect(states(task('awaiting_approval'))).toEqual([
      'done',
      'done',
      'current',
      'upcoming',
      'upcoming',
    ])
    expect(states(task('done'))).toEqual(['done', 'done', 'done', 'done', 'done'])
    expect(states(task('failed'))).toEqual(['done', 'failed', 'upcoming', 'upcoming', 'upcoming'])
  })

  it('uses publishing words for content and three steps for website fixes', () => {
    expect(stagesFromStatus(task('planned', 'owned_content')).stages.at(-1)?.label).toBe(
      'Published',
    )
    expect(stagesFromStatus(task('planned', 'owner_todo')).stages.map(s => s.label)).toEqual([
      'Found by the agent',
      'Your fix',
      'Verified fixed',
    ])
  })
})

describe('agent headline', () => {
  it('says what the agent is doing while it works', () => {
    const live = agentHeadline(task('ready', 'outreach_email', true), null, 'asana.com')
    expect(live).toEqual({
      title: 'Writing the draft for asana.com…',
      detail: 'The agent is writing the draft.',
      live: true,
    })
    const fromFlow = agentHeadline(task('ready'), { working: true, stage: 'sending', note: '' }, '')
    expect(fromFlow.title).toBe('Sending this task…')
  })

  it('explains why the agent is resting', () => {
    expect(agentHeadline(task('awaiting_approval'), null, '').title).toBe(
      'Waiting for your approval',
    )
    expect(agentHeadline(task('planned'), null, '')).toMatchObject({
      title: 'Scheduled',
      live: false,
    })
  })
})

describe('current stage', () => {
  it('counts the step the task is on, and treats a finished task as the last step', () => {
    expect(currentStage(task('ready'), null)).toEqual({ key: 'drafting', step: 2, total: 5 })
    expect(currentStage(task('done'), null)).toEqual({ key: 'done', step: 5, total: 5 })
  })
})
