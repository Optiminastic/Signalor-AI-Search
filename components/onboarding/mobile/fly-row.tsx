import { motion } from 'motion/react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

const STAGGER_SECONDS = 0.04
/** Rows further down come in together, so a long list never makes anyone wait. */
const LAST_STAGGERED = 8

interface FlyRowProps {
  index: number
  className?: string
  children: ReactNode
}

/** One row of a step's list: rises in after the one above, and flies into the card on Continue. */
export function FlyRow({ index, className, children }: FlyRowProps): JSX.Element {
  return (
    <motion.div
      data-fly
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.32,
        delay: 0.05 + Math.min(index, LAST_STAGGERED) * STAGGER_SECONDS,
      }}
      className={cn('border-b border-neutral-200 last:border-b-0', className)}
    >
      {children}
    </motion.div>
  )
}
