import { describe, expect, it } from 'vitest'

import { ApiError } from '@/lib/api/client'

import { choicesFrom, isKeyed } from './blog-connect'

describe('blog connect', () => {
  it('reads the blogs to pick from a 409 only', () => {
    const data = { detail: 'Pick', choices: [{ id: 'c1', label: 'Site: Blog' }] }
    expect(choicesFrom(new ApiError('Pick', 409, data))).toEqual([
      { id: 'c1', label: 'Site: Blog' },
    ])
    expect(choicesFrom(new ApiError('Bad', 400, data))).toEqual([])
    expect(choicesFrom(new ApiError('Pick', 409, { detail: 'Pick' }))).toEqual([])
    expect(choicesFrom(new Error('x'))).toEqual([])
  })

  it('knows which platforms connect with a key', () => {
    expect(isKeyed('ghost')).toBe(true)
    expect(isKeyed('wordpress')).toBe(false)
  })
})
