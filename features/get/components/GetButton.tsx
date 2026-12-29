import type { ReactNode } from 'react'

import { AdLink } from '@/features/site/components/analytics/ad-link'

type GetButtonVariant = 'dark' | 'soft'

interface GetButtonProps {
  href: string
  variant: GetButtonVariant
  children: ReactNode
}

const BASE_CLASS =
  'inline-flex h-9 shrink-0 items-center justify-center rounded-full px-4 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

const VARIANT_CLASS: Record<GetButtonVariant, string> = {
  dark: 'bg-foreground text-background hover:bg-foreground/85',
  soft: 'bg-muted text-foreground hover:bg-muted/70 ring-1 ring-border',
}

/** A pill button on the /get page. It keeps the visitor's ad click id on the link it opens. */
export function GetButton({ href, variant, children }: GetButtonProps): JSX.Element {
  return (
    <AdLink href={href} className={`${BASE_CLASS} ${VARIANT_CLASS[variant]}`}>
      {children}
    </AdLink>
  )
}
