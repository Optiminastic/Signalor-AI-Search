// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { WorkspaceSwitcher } from '@/features/catalyst/components/WorkspaceSwitcher'

const push = vi.fn()
const clear = vi.fn()
let canCreate = true
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))
vi.mock('@/stores/useOnboardingWizardStore', () => ({ clearWizardProgress: () => clear() }))
vi.mock('@/hooks/useBrandCapacity', () => ({ useBrandCapacity: () => ({ data: { canCreate } }) }))
vi.mock('@/hooks/useActiveProject', () => ({
  useActiveProject: () => ({ projects: [], activeOrg: null, select: vi.fn() }),
}))

let root: Root
let box: HTMLDivElement
const button = (text: string): HTMLButtonElement | undefined =>
  [...box.querySelectorAll('button')].find(b => b.textContent?.includes(text))

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  push.mockClear()
  clear.mockClear()
  box = document.body.appendChild(document.createElement('div'))
  root = createRoot(box)
  act(() => root.render(<WorkspaceSwitcher />))
  act(() => button('No project')?.click())
})
afterEach(() => {
  act(() => root.unmount())
  box.remove()
  canCreate = true
})

describe('Create new brand in the brand menu', () => {
  it('starts a fresh brand setup and closes the menu', () => {
    act(() => button('Create new brand')?.click())
    expect(clear).toHaveBeenCalledOnce()
    expect(push).toHaveBeenCalledWith('/onboarding?new=brand')
    expect(button('Create new brand')).toBeUndefined()
  })

  it('closes when the user presses outside', () => {
    act(() => void document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })))
    expect(button('Create new brand')).toBeUndefined()
  })

  it('is off when the plan has no brand slot left', () => {
    canCreate = false
    act(() => root.render(<WorkspaceSwitcher />))
    act(() => button('No project')?.click())
    act(() => button('No project')?.click())
    expect(button('Create new brand')?.disabled).toBe(true)
  })
})
