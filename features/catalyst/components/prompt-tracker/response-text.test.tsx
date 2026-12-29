import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { ResponseText } from '@/features/catalyst/components/prompt-tracker/ResponseText'

// The real DeepSeek line that showed raw "**" and link syntax (2026-12-01).
const HEADING_LINE = '### **1. [dastaan.studio](https://dastaan.studio/home-decor)**  '

describe('ResponseText', () => {
  it('renders bold and links inside headings instead of raw markdown', () => {
    const html = renderToStaticMarkup(<ResponseText text={HEADING_LINE} />)
    expect(html).not.toContain('**')
    expect(html).not.toContain('](')
    expect(html).toContain('<strong')
    expect(html).toContain('href="https://dastaan.studio/home-decor"')
    expect(html).toContain('>dastaan.studio</')
  })

  it('renders links in bullets and plain lines, opening safely in a new tab', () => {
    const html = renderToStaticMarkup(
      <ResponseText text={'- See [3dprintshop.in](https://3dprintshop.in/p) for more'} />,
    )
    expect(html).toContain('href="https://3dprintshop.in/p"')
    expect(html).toContain('rel="noopener noreferrer nofollow"')
    expect(html).toContain('for more')
  })

  it('never makes a non-http link clickable', () => {
    const html = renderToStaticMarkup(
      <ResponseText text={'Click [here](javascript:alert(1)) now'} />,
    )
    expect(html).not.toContain('<a')
    expect(html).not.toContain('href="javascript')
  })

  it('still highlights the brand inside link text', () => {
    const html = renderToStaticMarkup(
      <ResponseText
        text={'**2. [3dprintshop.in](https://3dprintshop.in/)**'}
        terms={[{ value: '3dprintshop.in', kind: 'domain' }]}
      />,
    )
    expect(html).toContain('<mark')
    expect(html).toContain('href="https://3dprintshop.in/"')
  })

  it('leaves out markdown divider lines but keeps bullets', () => {
    const html = renderToStaticMarkup(<ResponseText text={'First\n\n---\n\n- Second'} />)
    expect(html).not.toContain('---')
    expect(html).toContain('First')
    expect(html).toContain('Second')
  })
})
