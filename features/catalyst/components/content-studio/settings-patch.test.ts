import { describe, expect, it } from 'vitest'

import { articleSettingsSchema } from '@/lib/api/content-studio'

import { patchSettings } from './settings-patch'

const defaults = articleSettingsSchema.parse({
  content: {},
  knowledge: {},
  formatting: {},
  structure: {},
  linking: {},
  images: {},
  translate: {},
  videos: {},
})

describe('patchSettings', () => {
  it('changes only the named fields of one group', () => {
    const next = patchSettings(defaults, 'content', { tone: 'friendly' })
    expect(next.content.tone).toBe('friendly')
    expect(next.content.length).toBe(defaults.content.length)
    expect(next.structure).toBe(defaults.structure)
  })

  it('does not change the original', () => {
    patchSettings(defaults, 'formatting', { tables: false })
    expect(defaults.formatting.tables).toBe(true)
  })
})
