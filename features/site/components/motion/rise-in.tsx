'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { REVEAL_VIEWPORT, RISE_EASE } from './motion-config'

interface RiseInProps {
  children: ReactNode
  className?: string
}

/** Slides a large preview (board, form, screenshot) up into place on first view. */
export function RiseIn({ children, className }: RiseInProps): React.JSX.Element {
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 96 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ ...REVEAL_VIEWPORT, margin: '0px' }}
      transition={{ duration: 0.7, ease: RISE_EASE }}
    >
      {children}
    </motion.div>
  )
}
