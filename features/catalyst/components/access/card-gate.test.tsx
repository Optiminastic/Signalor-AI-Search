import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { AccessState } from '@/features/catalyst/access'
import { CardGate } from '@/features/catalyst/components/access/CardGate'

const state = vi.hoisted(() => ({ value: 'visible' as AccessState }))
vi.mock('@/features/catalyst/components/access/useAccess', () => ({
  useAccess: () => state.value,
}))

const render = (): string =>
  renderToStaticMarkup(
    <CardGate section="cited_urls" label="Citations" clear={160}>
      <p>card content</p>
    </CardGate>,
  )

describe('CardGate', () => {
  beforeEach(() => {
    state.value = 'visible'
  })

  it('shows a visible card as it is', () => {
    const html = render()
    expect(html).toContain('card content')
    expect(html).not.toContain('Unlock')
  })

  it('keeps the top of a blurred card clear and blurs the rest behind the unlock button', () => {
    state.value = 'blurred'
    const html = render()
    expect(html).toContain('card content')
    expect(html).toContain('backdrop-blur')
    expect(html).toContain('top:160px')
    expect(html).toContain('Unlock Citations')
  })

  it('does not render a locked card', () => {
    state.value = 'locked'
    const html = render()
    expect(html).not.toContain('card content')
    expect(html).toContain('Citations is locked')
  })
})
