import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { ArrowRight, Loader2 } from '@/lib/icons'
import { cn } from '@/lib/utils'

const CORNER_PX = 14

interface CtaButtonProps {
  children: ReactNode
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  busy?: boolean
  /** Shown before the text instead of the arrow after it. */
  icon?: ReactNode
  className?: string
}

/** The red button. Its shape glides from page to page while the text changes at once. */
export function CtaButton({
  children,
  type = 'button',
  onClick,
  disabled = false,
  busy = false,
  icon,
  className,
}: CtaButtonProps): JSX.Element {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || busy}
      className={cn(
        'relative flex h-[50px] w-full items-center justify-center text-[17px] font-semibold text-white disabled:opacity-60',
        className,
      )}
    >
      <motion.span
        aria-hidden
        layoutId="cta"
        style={{ borderRadius: CORNER_PX }}
        className="auth-cta-btn absolute inset-0"
      />
      <span className="relative flex items-center gap-2">
        {busy ? <Loader2 className="size-4.5 animate-spin" aria-hidden /> : icon}
        {children}
        {!busy && !icon && <ArrowRight className="size-4.5" aria-hidden />}
      </span>
    </button>
  )
}
