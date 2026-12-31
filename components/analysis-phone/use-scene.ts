import { useEffect, useRef, useState } from 'react'

import { NO_SCENE, stepScene, type SceneInput, type SceneKey } from './scene-plan'

const TICK_MS = 250

/** The scene to show now, following the analysis as it really goes. */
export function useScene(input: SceneInput): SceneKey | null {
  const latest = useRef(input)
  useEffect(() => {
    latest.current = input
  })
  const [state, setState] = useState(NO_SCENE)
  useEffect(() => {
    const step = (): void => setState(s => stepScene(s, latest.current, performance.now()))
    step()
    const id = setInterval(step, TICK_MS)
    return () => clearInterval(id)
  }, [])
  return state.scene
}
