import { describe, expect, it } from 'vitest'

import { countOf, total } from '@/features/catalyst/components/agent-page/charts/chart-model'
import {
  capSplit,
  pipelineSplit,
  pitchStats,
  sourceSplit,
} from '@/features/catalyst/components/agent-page/guest-posts/guest-posts-model'
import type { GuestSite, GuestStage } from '@/lib/api/agent-mode-guest-posts'

const PITCH = { sentOn: '2026-12-01', followupsSent: 1, nextFollowUpOn: null, repliedAt: null }

interface SiteSeed {
  stage: GuestStage
  source?: GuestSite['source']
  pitched?: boolean
}

const site = (
  { stage, source = 'search', pitched = false }: SiteSeed,
  index: number,
): GuestSite => ({
  taskId: index,
  domain: `site-${String(index)}.com`,
  guidelinesUrl: '',
  source,
  topic: '',
  reason: '',
  scheduledFor: '2026-12-01',
  stage,
  pitch: pitched ? PITCH : null,
})

const SITES = (
  [
    { stage: 'to_pitch', source: 'cited' },
    { stage: 'pitching', source: 'cited' },
    { stage: 'pitch_waiting' },
    { stage: 'needs_contact', source: 'competitor' },
    { stage: 'pitched', pitched: true },
    { stage: 'replied', pitched: true },
    { stage: 'declined', pitched: true },
    { stage: 'no_reply', pitched: true },
    { stage: 'skipped' },
  ] satisfies SiteSeed[]
).map(site)

describe('pipelineSplit', () => {
  it('groups sites by where they stand, furthest along first, without empty steps', () => {
    expect(pipelineSplit(SITES).map(s => [s.key, s.count])).toEqual([
      ['replied', 1],
      ['pitched', 1],
      ['needs_you', 2],
      ['to_pitch', 2],
      ['closed', 2],
      ['skipped', 1],
    ])
  })

  it('counts every site once and is empty for no sites', () => {
    expect(total(pipelineSplit(SITES))).toBe(SITES.length)
    expect(pipelineSplit([])).toEqual([])
  })
})

describe('sourceSplit', () => {
  it('counts sites by how they were found and leaves out unused sources', () => {
    expect(sourceSplit(SITES).map(s => [s.key, s.count])).toEqual([
      ['cited', 2],
      ['competitor', 1],
      ['search', 6],
    ])
    expect(sourceSplit(SITES.slice(0, 2)).map(s => s.key)).toEqual(['cited'])
  })
})

describe('capSplit', () => {
  it('splits the monthly limit into sites in the plan and room left', () => {
    const slices = capSplit(SITES, 12)
    expect(countOf(slices, 'used')).toBe(9)
    expect(countOf(slices, 'left')).toBe(3)
  })

  it('never shows more than the limit or negative room', () => {
    const slices = capSplit(SITES, 8)
    expect(countOf(slices, 'used')).toBe(8)
    expect(countOf(slices, 'left')).toBe(0)
  })
})

describe('pitchStats', () => {
  it('counts pitches sent, follow-ups and the editors who answered', () => {
    expect(pitchStats(SITES)).toEqual({ sent: 4, followUps: 4, replies: 2, replyRate: 50 })
  })

  it('has no reply rate before any pitch is sent', () => {
    expect(pitchStats(SITES.slice(0, 4))).toEqual({
      sent: 0,
      followUps: 0,
      replies: 0,
      replyRate: 0,
    })
  })
})
