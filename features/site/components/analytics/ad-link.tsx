'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'

import { withAdParams } from '@/features/site/lib/ad-params'

interface AdLinkProps {
  /** A path on this site, e.g. `/sign-up`. */
  href: string
  className?: string
  children: ReactNode
}

/**
 * A link that takes the page's ad click id and campaign tags along with it, so a
 * visitor who arrived from an ad is still recognised on the page it leads to.
 * Renders the plain link first (and without JavaScript), then adds the parameters.
 */
export function AdLink({ href, className, children }: AdLinkProps): JSX.Element {
  const [target, setTarget] = useState(href)
  useEffect(() => {
    setTarget(withAdParams(href, window.location.search))
  }, [href])
  return (
    <Link href={target} className={className}>
      {children}
    </Link>
  )
}
