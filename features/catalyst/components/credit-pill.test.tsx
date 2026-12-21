import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CreditPill } from '@/features/catalyst/components/CreditPill'

const market = vi.hoisted(() => ({ data: undefined as { balance: number } | undefined }))

vi.mock('@/hooks/useMarketplace', () => ({ useMarketplace: () => ({ data: market.data }) }))
vi.mock('@/hooks/useActiveProject', () => ({ useActiveProject: () => ({ slug: 'acme' }) }))
vi.mock('@/hooks/useBrandPath', () => ({
  useBrandPath:
    () =>
    (sub = '') =>
      `/dashboard/acme/${sub}`,
}))

describe('CreditPill', () => {
  beforeEach(() => {
    market.data = undefined
  })

  it('renders nothing until the balance has loaded', () => {
    expect(renderToStaticMarkup(<CreditPill />)).toBe('')
  })

  it('shows the balance and links to the marketplace tab', () => {
    market.data = { balance: 12500 }
    const html = renderToStaticMarkup(<CreditPill />)
    expect(html).toContain('12,500')
    expect(html).toContain('href="/dashboard/acme/backlinks?tab=marketplace"')
  })

  it('shows a zero balance rather than hiding it', () => {
    market.data = { balance: 0 }
    expect(renderToStaticMarkup(<CreditPill />)).toContain('>0<')
  })
})
