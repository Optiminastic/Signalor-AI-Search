'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { REVEAL_EASE, REVEAL_VIEWPORT } from './motion-config'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Seconds to wait after the element enters the viewport. */
  delay?: number
}

/** Fades and lifts its children into place the first time they scroll into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps): React.JSX.Element {
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: REVEAL_EASE, delay }}
    >
      {children}
    </motion.div>
  )
}
