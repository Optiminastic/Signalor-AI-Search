import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { TickBar } from '@/features/catalyst/components/brands/BrandBits'
import type { LiveJob } from '@/lib/api/run-progress'

import { JobList } from './job-list'
import { SCENES, type SceneKey } from './scene-plan'

/** After this long, say why it is taking a while. */
const LONG_MS = 150_000
const TICK_PX = 5
/** Side space, the gap and the percentage beside the bar. */
const BESIDE_BAR_PX = 48 + 66

function useLongRun(): boolean {
  const [long, setLong] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setLong(true), LONG_MS)
    return () => clearTimeout(id)
  }, [])
  return long
}

function useTicks(): number {
  const [ticks, setTicks] = useState(52)
  useEffect(() => {
    const fit = (): void => setTicks(Math.floor((window.innerWidth - BESIDE_BAR_PX) / TICK_PX))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return ticks
}

interface AnalysisPanelProps {
  scene: SceneKey | null
  jobs: LiveJob[]
  progress: number
}

/** Under the picture: what is happening, how far it is and every part's state. */
export function AnalysisPanel({ scene, jobs, progress }: AnalysisPanelProps): JSX.Element {
  const info = scene ? SCENES[scene] : null
  const long = useLongRun()
  const ticks = useTicks()
  return (
    <div className="px-6 pt-5 pb-[max(1.125rem,env(safe-area-inset-bottom))]">
      <div className="relative h-[58px]" aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={scene ?? 'start'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <h1 className="text-foreground truncate text-[21px] leading-tight font-semibold tracking-tight">
              {info?.title ?? 'Starting your analysis'}
            </h1>
            <p className="mt-1 truncate text-[15px] text-neutral-600">
              {info?.detail(jobs.find(job => job.key === info.job)) ?? 'This takes a minute or two'}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <TickBar value={progress} ticks={ticks} showValue={false} />
        <span className="text-foreground text-[20px] font-semibold tabular-nums">{progress}%</span>
      </div>
      <div className="mt-3 [@media(max-height:480px)]:hidden">
        <JobList jobs={jobs} now={info?.job} />
      </div>
      <p className="mt-3 text-[13px] leading-snug text-neutral-500 [@media(max-height:620px)]:hidden">
        {long
          ? 'Bigger sites take a little longer. Keep this page open.'
          : 'Keep this page open. Your report opens by itself.'}
      </p>
    </div>
  )
}
