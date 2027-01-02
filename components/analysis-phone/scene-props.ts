import type { AnalysisSetup } from '@/lib/api/run-progress'

export interface SceneProps {
  setup: AnalysisSetup | null
}

/** White cards, and the grey lines that stand for text, shared by the scenes. */
export const CARD = 'bg-white shadow-[0_0_0_1px_#e8dcd9,0_10px_26px_#7a2a2014]'
export const LINE = 'block rounded-full bg-[#e5e2de]'
/** Every moving element starts in the corner; place() moves its centre. */
export const PIN = 'absolute top-0 left-0'
