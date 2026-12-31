import { motion } from 'motion/react'

import { MAIN_PILLARS } from '@/features/catalyst/pillar-groups'
import { cn } from '@/lib/utils'

import type { Launch } from '../use-launch'

/** The card finishes growing before its lines come in. */
const FIRST_LINE_SECONDS = 0.18
const LINE_GAP_SECONDS = 0.05
const PILLAR_GAP_SECONDS = 0.04
/** On a tall phone the lines stop growing here and the six areas sit at the bottom. */
const TALLEST_ROW_PX = 58

/** The review inside the full-screen brand card: what will be analysed and scored. */
export function LaunchReview({ launch }: { launch: Launch }): JSX.Element {
  const { summary } = launch
  const pillarsStart = FIRST_LINE_SECONDS + summary.length * LINE_GAP_SECONDS
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-1.5">
      <motion.h1
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-foreground pb-2.5 text-[19px] font-semibold tracking-tight"
      >
        Review and launch
      </motion.h1>
      <dl
        style={{ maxHeight: summary.length * TALLEST_ROW_PX }}
        className="flex min-h-fit flex-1 flex-col rounded-2xl border border-neutral-200"
      >
        {summary.map((row, i) => (
          <motion.div
            key={row.k}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: FIRST_LINE_SECONDS + i * LINE_GAP_SECONDS }}
            className="flex min-h-9 flex-1 items-center justify-between gap-4 border-b border-neutral-200 px-3.5 text-[15px] last:border-b-0"
          >
            <dt className="shrink-0 text-neutral-600">{row.k}</dt>
            <dd
              className={cn(
                'min-w-0 truncate font-semibold',
                row.warn ? 'text-[#8f4708]' : 'text-foreground',
              )}
            >
              {row.v}
            </dd>
          </motion.div>
        ))}
      </dl>
      <p className="mt-auto pt-4 pb-2 text-[13.5px] text-neutral-600">
        We&apos;ll score these six areas
      </p>
      <ul className="grid grid-cols-2 gap-2">
        {MAIN_PILLARS.map(({ key, label }, i) => (
          <motion.li
            key={key}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.26, delay: pillarsStart + i * PILLAR_GAP_SECONDS }}
            className="flex min-h-8 items-center justify-center rounded-[10px] border border-neutral-200 px-1 py-1 text-center text-[12.5px] leading-tight font-medium text-neutral-700 [@media(min-height:800px)]:min-h-10"
          >
            {label}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
