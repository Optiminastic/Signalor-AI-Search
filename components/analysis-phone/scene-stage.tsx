import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { BrandLogo } from '@/components/onboarding/brand-logo'
import { SignalorMark } from '@/components/SignalorMark'
import type { AnalysisSetup } from '@/lib/api/run-progress'

import { SCENES, type SceneKey } from './scene-plan'
import { SceneView } from './scene-view'

/** Scenes are drawn at this size and scaled to the phone. */
const WIDTH = 375
const HEIGHT = 424
const LOGO_PX = 52
const START_LOGO = [WIDTH / 2, HEIGHT / 2, 96] as const
const GLIDE = { duration: 0.65, ease: [0.65, 0, 0.35, 1] } as const

/** How much to scale the picture so it fits the space it gets. */
function useFit(): [React.RefObject<HTMLDivElement | null>, number] {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useEffect(() => {
    if (!box.current) return
    const watch = new ResizeObserver(([{ contentRect: r }]) =>
      setScale(Math.min(r.width / WIDTH, r.height / HEIGHT)),
    )
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  return [box, scale]
}

interface SceneStageProps {
  scene: SceneKey | null
  setup: AnalysisSetup | null
}

/** The moving picture. Scenes come and go; the brand's logo travels from one to the next. */
export function SceneStage({ scene, setup }: SceneStageProps): JSX.Element {
  const [box, scale] = useFit()
  const [x, y, size] = scene ? SCENES[scene].logo : START_LOGO
  return (
    <div
      ref={box}
      aria-hidden={scene !== 'ready'}
      className="relative min-h-[160px] flex-1 overflow-hidden rounded-b-[32px] bg-[#fbe6e2]"
    >
      <div
        className="absolute top-1/2 left-1/2 h-[424px] w-[375px]"
        style={{ transform: `translate(-50%,-50%) scale(${scale})` }}
      >
        <AnimatePresence>
          {scene && (
            <motion.div
              key={scene}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1, transition: { delay: 0.15, duration: 0.4 } }}
              exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.25 } }}
              className="absolute inset-0"
            >
              <SceneView scene={scene} setup={setup} />
            </motion.div>
          )}
        </AnimatePresence>
        {(setup || scene) && (
          <motion.div
            initial={{ opacity: 0, x, y, scale: size / LOGO_PX }}
            animate={{ opacity: 1, x, y, scale: size / LOGO_PX }}
            transition={GLIDE}
            className="absolute -top-[26px] -left-[26px] z-30"
          >
            {setup ? (
              <BrandLogo site={setup.site} name={setup.brand} size="lg" />
            ) : (
              <span className="grid size-13 place-items-center rounded-[13px] bg-white">
                <SignalorMark className="size-8" />
              </span>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
