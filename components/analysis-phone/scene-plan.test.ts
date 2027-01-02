import { describe, expect, it } from 'vitest'

import type { AnalysisSetup, LiveJob } from '@/lib/api/run-progress'

import { finishJobs, jobsToShow, type JobKey } from './live-jobs'
import { HOLD_MS, NO_SCENE, SCENES, stepScene, type SceneInput, type SceneKey } from './scene-plan'

const SETUP: AnalysisSetup = {
  brand: 'Acme',
  site: 'https://acme.com',
  prompts: ['best tool?'],
  competitors: [{ name: 'Rival', domain: 'rival.com' }],
}

function job(key: JobKey, state: LiveJob['state'], over: Partial<LiveJob> = {}): LiveJob {
  return { key, state, fraction: 0.5, done: null, total: null, ...over }
}

interface Finish {
  /** Seconds after the start when each part ends. */
  ends: Record<Exclude<JobKey, 'report'>, number>
  complete: number
}

/** Plays a whole analysis and returns [second, scene] for every change. */
function play(
  { ends, complete }: Finish,
  setup: AnalysisSetup | null = SETUP,
): [number, SceneKey][] {
  const enginesEnd = Math.max(...Object.values(ends))
  const inputAt = (sec: number): SceneInput => ({
    setup,
    done: sec >= complete,
    jobs: [
      ...Object.entries(ends).map(([key, end]) =>
        job(key as JobKey, sec < end ? 'running' : 'done', {
          ...(key === 'answers' && sec > 10 && { done: sec > 14 ? 3 : 0, total: 40 }),
        }),
      ),
      job('report', sec >= enginesEnd ? 'running' : 'waiting'),
    ],
  })
  let state = NO_SCENE
  const shown: [number, SceneKey][] = []
  for (let ms = 0; state.scene !== 'ready' && ms < 900_000; ms += 250) {
    const next = stepScene(state, inputAt(ms / 1000), ms)
    if (next !== state && next.scene) shown.push([ms / 1000, next.scene])
    state = next
  }
  return shown
}

const NORMAL: Finish = {
  ends: { pages: 40, links: 60, speed: 70, access: 20, answers: 60 },
  complete: 95,
}

describe('stepScene', () => {
  it('shows every part of a normal analysis, one scene for about 7 seconds', () => {
    const shown = play(NORMAL)
    const jobs = new Set(shown.map(([, key]) => SCENES[key].job))
    expect(jobs).toEqual(new Set(['pages', 'links', 'speed', 'access', 'answers', 'report']))
    expect(shown.at(-1)).toEqual([95, 'ready'])
  })

  it('never starts a scene for a part that is not running', () => {
    for (const [sec, key] of play(NORMAL)) {
      const part = SCENES[key].job
      if (part === 'report') expect(sec).toBeGreaterThanOrEqual(70)
      else expect(sec).toBeLessThan(NORMAL.ends[part])
    }
  })

  it('jumps to the end within a second when the analysis is quick', () => {
    const shown = play({
      ends: { pages: 3, links: 4, speed: 5, access: 2, answers: 5 },
      complete: 8,
    })
    expect(shown.at(-1)?.[1]).toBe('ready')
    expect(shown.at(-1)?.[0]).toBeLessThan(9)
  })

  it('leaves a scene early when its part finishes early', () => {
    const [, second] = play({ ...NORMAL, ends: { ...NORMAL.ends, pages: 1 } })
    expect(second[0]).toBeLessThan(HOLD_MS / 1000)
  })

  it('keeps changing while the answers take very long', () => {
    const shown = play({ ends: { ...NORMAL.ends, answers: 400 }, complete: 430 })
    const slow = shown.filter(([sec]) => sec > 80 && sec < 400).map(([, key]) => key)
    expect(new Set(slow)).toEqual(new Set(['chat', 'orbit', 'read', 'sources']))
    slow.slice(1).forEach((key, i) => expect(key).not.toBe(slow[i]))
  })

  it('leaves out questions and competitors we do not have', () => {
    const keys = play(NORMAL, null).map(([, key]) => key)
    expect(keys).not.toContain('chat')
    expect(keys).not.toContain('write')
    expect(keys).not.toContain('compare')
  })

  it('stays on the last scene instead of going blank when nothing is running', () => {
    const state = { scene: 'pages' as const, since: 0, history: ['pages' as const] }
    const input = { setup: SETUP, done: false, jobs: [job('pages', 'done')] }
    expect(stepScene(state, input, 60_000)).toBe(state)
  })
})

describe('scene texts', () => {
  it('states only counts the audit reported', () => {
    expect(SCENES.links.detail(job('links', 'running', { done: 38 }))).toBe(
      '38 addresses checked so far',
    )
    expect(SCENES.links.detail(job('links', 'running'))).not.toMatch(/\d/)
    expect(SCENES.chat.detail(job('answers', 'running', { done: 12, total: 40 }))).toBe(
      '12 of 40 back so far',
    )
  })
})

describe('jobsToShow', () => {
  it('uses the reported parts when there are any', () => {
    const jobs = [job('pages', 'running')]
    expect(jobsToShow(jobs, 90, '')).toBe(jobs)
  })

  it('reads the one-after-another analysis from its percentage and phase', () => {
    const jobs = jobsToShow([], 40, 'Asking AI engines (3/10)')
    expect(jobs.map(j => [j.key, j.state])).toEqual([
      ['pages', 'done'],
      ['access', 'done'],
      ['answers', 'running'],
      ['report', 'waiting'],
    ])
    expect(jobs[2]).toMatchObject({ done: 3, total: 10 })
  })

  it('marks everything but failed parts done at the end', () => {
    const jobs = finishJobs([job('pages', 'running'), job('speed', 'failed')])
    expect(jobs.map(j => j.state)).toEqual(['done', 'failed'])
  })
})
