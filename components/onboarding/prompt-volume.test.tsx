import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { placeText, PromptVolume, volumeMeaning, volumeText } from './prompt-volume'
import { unmeasured } from './use-prompt-volumes'

const row = { prompt: 'Best CRM for startups?', volume: 5400, keyword: 'crm for startups' }

describe('prompt volume', () => {
  it('shortens big numbers and never calls a small one zero', () => {
    expect(volumeText(5400)).toBe('5.4K')
    expect(volumeText(0)).toBe('<10')
  })

  it('names the search term and place it was measured for', () => {
    expect(volumeMeaning(row, 'India')).toBe(
      'About 5,400 Google searches a month in India for "crm for startups"',
    )
    expect(volumeMeaning({ ...row, volume: 0 }, 'Worldwide')).toContain('Fewer than 10')
  })

  it('words the place properly', () => {
    expect(placeText('United States')).toBe('in the United States')
    expect(placeText('India')).toBe('in India')
  })

  it('shows a dash when unknown and nothing when the lookup failed', () => {
    const unknown = { ...row, volume: null }
    expect(
      renderToStaticMarkup(<PromptVolume row={unknown} market="India" loading={false} />),
    ).toContain('—')
    expect(renderToStaticMarkup(<PromptVolume row={undefined} market="" loading={false} />)).toBe(
      '',
    )
  })

  it('looks up only saved prompts without a number', () => {
    const known = new Map([[row.prompt, row]])
    expect(unmeasured([row.prompt, ' Best ERP? ', '', 'Best ERP?'], known)).toBe('Best ERP?')
  })
})
