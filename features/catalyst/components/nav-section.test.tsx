import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { NavSection } from '@/features/catalyst/components/NavSection'

describe('NavSection', () => {
  it('shows its label above the rows when expanded', () => {
    const html = renderToStaticMarkup(
      <NavSection label="Optimize" collapsed={false}>
        <a href="/x">Content</a>
      </NavSection>,
    )
    expect(html).toContain('>Optimize<')
    expect(html).toContain('Content')
  })

  it('turns the label into a hairline in the collapsed rail', () => {
    const html = renderToStaticMarkup(
      <NavSection label="Optimize" collapsed>
        <a href="/x">Content</a>
      </NavSection>,
    )
    expect(html).not.toContain('Optimize')
    expect(html).toContain('h-px')
  })

  it('renders no label for the top section', () => {
    const html = renderToStaticMarkup(
      <NavSection collapsed={false}>
        <a href="/x">Overview</a>
      </NavSection>,
    )
    expect(html).not.toContain('<p')
  })
})
