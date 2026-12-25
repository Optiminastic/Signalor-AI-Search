import { describe, expect, it } from 'vitest'

import { foldSteps, toolFamily, toolLabel } from '@/features/catalyst/agent-tool-labels'

describe('toolLabel', () => {
  it('names a known tool in plain words and tidies an unknown one', () => {
    expect(toolLabel('create_routine')).toBe('Set up a routine')
    expect(toolLabel('read_from_app')).toBe('Read from a connected app')
    expect(toolLabel('some_new_tool')).toBe('Some new tool')
  })
})

describe('toolFamily', () => {
  it('sorts tools by the kind of work they do', () => {
    expect(toolFamily('get_plan')).toBe('read')
    expect(toolFamily('search_web')).toBe('web')
    expect(toolFamily('add_calendar_task')).toBe('plan')
    expect(toolFamily('remember')).toBe('memory')
    expect(toolFamily('read_from_app')).toBe('app')
    expect(toolFamily('create_routine')).toBe('routine')
    expect(toolFamily('pause_program')).toBe('settings')
  })

  it('treats any "check now" tool as a check and anything unknown as a read', () => {
    expect(toolFamily('check_ranks_now')).toBe('check')
    expect(toolFamily('check_something_new_now')).toBe('check')
    expect(toolFamily('some_new_tool')).toBe('read')
  })
})

describe('foldSteps', () => {
  const step = (tool: string, ok = true): { tool: string; ok: boolean } => ({ tool, ok })

  it('folds the same tool run in a row into one line with a count', () => {
    const steps = [
      step('read_dashboard'),
      step('read_dashboard'),
      step('get_plan'),
      step('read_dashboard'),
    ]
    expect(foldSteps(steps)).toEqual([
      { tool: 'read_dashboard', times: 2, ok: true },
      { tool: 'get_plan', times: 1, ok: true },
      { tool: 'read_dashboard', times: 1, ok: true },
    ])
  })

  it('marks a folded line as failed when any of its runs failed, and leaves its input alone', () => {
    const steps = [step('search_web'), step('search_web', false)]
    expect(foldSteps(steps)).toEqual([{ tool: 'search_web', times: 2, ok: false }])
    expect(steps).toHaveLength(2)
    expect(foldSteps([])).toEqual([])
  })
})
