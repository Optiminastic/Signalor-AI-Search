'use client'

import { motion, MotionConfig } from 'motion/react'
import { useEffect } from 'react'

import { useAnalysisProgress } from '@/hooks/useAnalysisProgress'

import { AnalysisFailed } from './analysis-failed'
import { AnalysisPanel } from './analysis-panel'
import { finishJobs, jobsToShow } from './live-jobs'
import { SceneStage } from './scene-stage'
import { useScene } from './use-scene'

/** Long enough for the last scene: the message, then the dashboard sliding up. */
const LEAVE_AFTER_MS = 3200

/** Keeps the cookie notice at the top, away from the text at the bottom. */
function useBottomText(): void {
  useEffect(() => {
    const { dataset } = document.documentElement
    dataset.bottomAction = ''
    return () => {
      delete dataset.bottomAction
    }
  }, [])
}

/** The analysing screen on a phone. The picture always shows a part that is running right now. */
export function PhoneAnalysis(): JSX.Element {
  const run = useAnalysisProgress({ withSetup: true, leaveAfterMs: LEAVE_AFTER_MS })
  const live = run.loaded ? jobsToShow(run.jobs, run.progress, run.phase) : []
  const jobs = run.done ? finishJobs(live) : live
  const scene = useScene({ jobs, setup: run.setup, done: run.done })
  useBottomText()
  if (run.failed) return <AnalysisFailed />
  const ready = scene === 'ready'
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex h-dvh flex-col overflow-hidden bg-[#fcfcfb]">
        <SceneStage scene={scene} setup={run.setup} />
        <motion.div
          initial={false}
          animate={{ height: ready ? 0 : 'auto', opacity: ready ? 0 : 1 }}
          transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          className="shrink-0 overflow-hidden"
        >
          <AnalysisPanel scene={scene} jobs={jobs} progress={run.progress} />
        </motion.div>
      </main>
    </MotionConfig>
  )
}
