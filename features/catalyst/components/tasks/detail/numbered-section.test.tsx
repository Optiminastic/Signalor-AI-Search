import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { NumberedSection } from '@/features/catalyst/components/tasks/detail/NumberedSection'
import { TaskAffectedPages } from '@/features/catalyst/components/tasks/detail/TaskAffectedPages'

describe('NumberedSection', () => {
  it('shows the step number, the title and the pill', () => {
    const html = renderToStaticMarkup(
      <NumberedSection step={1} title="What we found" meta="13 pages affected">
        <p>body</p>
      </NumberedSection>,
    )
    expect(html).toContain('What we found')
    expect(html).toContain('13 pages affected')
    expect(html).toContain('>1<')
    expect(html).toContain('body')
  })

  it('leaves the pill out when there is none', () => {
    const html = renderToStaticMarkup(
      <NumberedSection step={2} title="How to fix it">
        <p>steps</p>
      </NumberedSection>,
    )
    expect(html).not.toContain('rounded-full')
  })
})

describe('TaskAffectedPages', () => {
  it('says so when the finding names no page', () => {
    expect(renderToStaticMarkup(<TaskAffectedPages pages={[]} />)).toContain(
      'No page recorded for this finding.',
    )
  })

  it('lists the first five pages and offers the rest', () => {
    const pages = Array.from({ length: 8 }, (_, i) => `https://example.com/p${i}`)
    const html = renderToStaticMarkup(<TaskAffectedPages pages={pages} />)
    expect(html).toContain('example.com/p4')
    expect(html).not.toContain('example.com/p5')
    expect(html).toContain('Show all 8 pages')
  })
})
