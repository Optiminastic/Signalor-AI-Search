'use client'

import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { domainFromInput } from './site-favicon'

const LOGO_DEBOUNCE_MS = 400
const FAVICON_SIZE_PX = 128

const SIZE_CLASS = {
  md: 'size-9 rounded-lg p-1.5 text-[13px]',
  lg: 'size-[52px] rounded-xl p-2 text-lg',
} as const

interface BrandLogoProps {
  /** A website as typed ("acme.com", "https://acme.com/about"); logo is looked up from its domain. */
  site: string
  /** First letter shown when there is no site yet or its logo can't load. */
  name: string
  size?: keyof typeof SIZE_CLASS
}

/** A brand's logo tile: the site's favicon, or a letter tile until one is available. */
export function BrandLogo({ site, name, size = 'md' }: BrandLogoProps): JSX.Element {
  const [domain, setDomain] = useState(() => domainFromInput(site))
  const [failed, setFailed] = useState(false)

  // Debounce so a competitor's website being typed doesn't request a logo per keystroke.
  useEffect(() => {
    const id = setTimeout(() => setDomain(domainFromInput(site)), LOGO_DEBOUNCE_MS)
    return () => clearTimeout(id)
  }, [site])

  useEffect(() => setFailed(false), [domain])

  const tile = cn(
    'border-border/70 flex shrink-0 items-center justify-center border bg-white shadow-input',
    SIZE_CLASS[size],
  )
  if (!domain || failed) {
    const letter = (name.trim()[0] ?? domainFromInput(site)[0] ?? '?').toUpperCase()
    return (
      <span aria-hidden className={cn(tile, 'bg-neutral-100 font-semibold text-neutral-500')}>
        {letter}
      </span>
    )
  }
  // External favicon (Google's service): a plain img, not next/image, so it isn't gated on remotePatterns.
  return (
    <span className={tile}>
      <img
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=${FAVICON_SIZE_PX}`}
        alt=""
        className="size-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  )
}
