import { describe, expect, it } from 'vitest'

import { desktopPage, DESKTOP_PAGES, PHONE_PAGES, phoneView } from '@/features/catalyst/phone-pages'

const at = (address: string): ReturnType<typeof phoneView> => {
  const url = new URL(address, 'https://example.com')
  return phoneView(url.pathname, url.searchParams.get('tab'), url.searchParams.get('view'))
}

describe('phoneView', () => {
  it('opens every page of the phone menu', () => {
    for (const page of PHONE_PAGES) expect(at(`/dashboard/acme/${page.path}`)).toBe(page.view)
  })

  it('keeps every other page for a desktop', () => {
    for (const page of DESKTOP_PAGES) expect(at(`/dashboard/acme/${page.path}`)).toBe('desktop')
    expect(at('/dashboard/acme/visibility?tab=keywords')).toBe('desktop')
    expect(at('/dashboard/acme/visibility?tab=visibility&view=insights')).toBe('desktop')
    expect(at('/dashboard/acme/visibility?tab=outcomes')).toBe('desktop')
    expect(at('/dashboard/acme/competitors/12')).toBe('desktop')
  })

  it('leaves addresses alone that are not about a brand', () => {
    expect(at('/dashboard')).toBeNull()
    expect(at('/dashboard/customers')).toBeNull()
    expect(at('/settings/account')).toBeNull()
  })
})

describe('desktopPage', () => {
  it('names the page, with its lock', () => {
    expect(desktopPage('/dashboard/acme/backlinks')).toMatchObject({
      label: 'Backlinks',
      section: 'backlinks',
    })
    expect(desktopPage('/dashboard/acme/shopping').label).toBe('This page')
  })
})
