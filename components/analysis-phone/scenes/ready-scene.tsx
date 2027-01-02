import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

import { SCENES } from '../scene-plan'
import { CARD, LINE } from '../scene-props'

const SLIDE = { delay: 1.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] } as const

/** The end: the message on a full red screen, and the dashboard coming up from below. */
export function ReadyScene(): JSX.Element {
  return (
    <div className="absolute inset-0">
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.45 }}
        className="text-foreground absolute inset-x-0 top-[236px] text-center text-[26px] font-semibold tracking-tight"
      >
        {SCENES.ready.title}
      </motion.h1>
      <motion.div
        aria-hidden
        initial={{ y: 520 }}
        animate={{ y: 0 }}
        transition={SLIDE}
        className={cn(CARD, 'absolute inset-x-3.5 top-[322px] h-[640px] rounded-t-[28px] p-[22px]')}
      >
        <span className={cn(LINE, 'h-[13px] w-[120px] bg-[#d9d5d1]')} />
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          {[0, 1, 2].map(i => (
            <span key={i} className="h-[84px] rounded-[17px] bg-[#fbeeeb]" />
          ))}
        </div>
        <span className="mt-3 block h-[150px] rounded-[17px] bg-[#f6f4f2]" />
        <span className={cn(LINE, 'mt-[22px] h-[9px]')} />
        <span className={cn(LINE, 'mt-3.5 h-[9px] w-[70%]')} />
      </motion.div>
    </div>
  )
}
