import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { ToolbarSelect } from '@/features/catalyst/components/ToolbarSelect'

const OPTIONS = [
  { value: '', label: 'All AI engines' },
  { value: 'chatgpt', label: 'ChatGPT' },
]

function render(value: string): string {
  return renderToStaticMarkup(
    <ToolbarSelect label="AI engine" value={value} options={OPTIONS} onChange={vi.fn()} />,
  )
}

describe('ToolbarSelect', () => {
  it('shows the current choice before it is opened', () => {
    expect(render('chatgpt')).toContain('ChatGPT')
  })

  it('works with an empty value, which "all" options use', () => {
    expect(render('')).toContain('All AI engines')
  })

  it('is named for screen readers', () => {
    expect(render('')).toContain('aria-label="AI engine"')
  })
})
