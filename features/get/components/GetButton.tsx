import Link from 'next/link'
import type { ReactNode } from 'react'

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

export function GetButton({ href, variant, children }: GetButtonProps): JSX.Element {
  return (
    <Link href={href} className={`${BASE_CLASS} ${VARIANT_CLASS[variant]}`}>
      {children}
    </Link>
  )
}
