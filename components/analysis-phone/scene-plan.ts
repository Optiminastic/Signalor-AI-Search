import type { AnalysisSetup, LiveJob } from '@/lib/api/run-progress'

import type { JobKey } from './live-jobs'

export type SceneKey =
  | 'pages'
  | 'write'
  | 'access'
  | 'chat'
  | 'links'
  | 'speed'
  | 'orbit'
  | 'read'
  | 'sources'
  | 'compare'
  | 'plan'
  | 'ready'

interface SceneInfo {
  /** The scene may only show while this part is running. */
  job: JobKey
  title: string
  detail: (job: LiveJob | undefined) => string
  /** Where the brand's logo sits in the 375 x 424 picture: centre x, centre y, size. */
  logo: [number, number, number]
  /** What else has to be true, e.g. the first answers must be back before we read them. */
  when?: (job: LiveJob, setup: AnalysisSetup | null) => boolean
}

const asking = (job: LiveJob): boolean => job.total !== null
const answered = (job: LiveJob): boolean => (job.done ?? 0) > 0
const hasPrompts = (setup: AnalysisSetup | null): boolean => (setup?.prompts.length ?? 0) > 0

function answersBack(job: LiveJob | undefined): string {
  if (!job?.total) return 'ChatGPT, Gemini, Perplexity and Claude'
  return `${job.done ?? 0} of ${job.total} back so far`
}

function counted(what: string, fallback: string): SceneInfo['detail'] {
  return job => (job?.done ? `${job.done} ${what} so far` : fallback)
}

export const SCENES: Record<SceneKey, SceneInfo> = {
  pages: {
    job: 'pages',
    title: 'Reading your pages',
    detail: () => 'Titles, headings, text and markup',
    logo: [187, 72, 58],
  },
  write: {
    job: 'answers',
    title: 'Getting your questions ready',
    detail: () => 'The ones real buyers ask AI',
    logo: [187, 50, 52],
    when: (job, setup) => !asking(job) && hasPrompts(setup),
  },
  access: {
    job: 'access',
    title: 'Can AI get into your site?',
    detail: () => 'Checking what AI is allowed to read',
    logo: [187, 212, 92],
  },
  chat: {
    job: 'answers',
    title: 'Asking AI about your market',
    detail: answersBack,
    logo: [46, 48, 50],
    when: (job, setup) => asking(job) && hasPrompts(setup),
  },
  links: {
    job: 'links',
    title: 'Following your links',
    detail: counted('addresses checked', 'Looking for broken links and images'),
    logo: [187, 206, 78],
  },
  speed: {
    job: 'speed',
    title: 'Racing through your pages',
    detail: counted('pages timed', 'Opening them in a real browser'),
    logo: [187, 212, 98],
  },
  orbit: {
    job: 'answers',
    title: 'Four AI tools, same questions',
    detail: answersBack,
    logo: [187, 212, 90],
  },
  read: {
    job: 'answers',
    title: 'Reading every answer',
    detail: () => 'Who AI names, and in what order',
    logo: [318, 66, 50],
    when: answered,
  },
  sources: {
    job: 'answers',
    title: 'Where AI gets its answers',
    detail: () => 'Saving every website it used',
    logo: [187, 350, 64],
    when: answered,
  },
  compare: {
    job: 'report',
    title: 'You and your competitors',
    detail: () => 'Comparing how AI talks about each',
    logo: [66, 86, 56],
    when: (_, setup) => (setup?.competitors.length ?? 0) > 0,
  },
  plan: {
    job: 'report',
    title: 'Writing your action list',
    detail: () => 'Most useful fixes first',
    logo: [187, 72, 58],
  },
  ready: {
    job: 'report',
    title: 'Your report is ready',
    detail: () => 'Opening it now',
    logo: [187, 150, 112],
    when: () => false, // only when the whole analysis is complete
  },
}

const ORDER = Object.keys(SCENES) as SceneKey[]
/** A scene stays this long, so nobody has to rush to read it. */
export const HOLD_MS = 7000
/** When its part finishes early, it still stays long enough to be understood. */
export const MIN_MS = 2600
/** The analysis is complete: don't keep people waiting for a scene. */
export const FINISH_MS = 900

export interface SceneInput {
  jobs: LiveJob[]
  setup: AnalysisSetup | null
  done: boolean
}

export interface SceneState {
  scene: SceneKey | null
  /** When it appeared. */
  since: number
  /** Every scene shown so far, oldest first. */
  history: SceneKey[]
}

export const NO_SCENE: SceneState = { scene: null, since: 0, history: [] }

function canShow(key: SceneKey, { jobs, setup }: SceneInput): boolean {
  const { job: jobKey, when } = SCENES[key]
  const job = jobs.find(j => j.key === jobKey)
  return job?.state === 'running' && (when?.(job, setup) ?? true)
}

/** The best next scene: about another part than the current one if possible, then least seen. */
function pickScene(state: SceneState, input: SceneInput): SceneKey | null {
  const options = ORDER.filter(key => key !== state.scene && canShow(key, input))
  const rank = (key: SceneKey): number[] => [
    state.scene && SCENES[key].job === SCENES[state.scene].job ? 1 : 0,
    state.history.filter(seen => seen === key).length,
    state.history.lastIndexOf(key),
  ]
  const [best] = options
    .map(key => ({ key, rank: rank(key) }))
    .sort((a, b) => a.rank.map((n, i) => n - b.rank[i]).find(n => n !== 0) ?? 0)
  return best?.key ?? null
}

/**
 * What to show now. There is no script or timer for the whole analysis: scenes only ever come
 * from parts that are running, so a quick analysis skips ahead and a slow one keeps changing.
 */
export function stepScene(state: SceneState, input: SceneInput, now: number): SceneState {
  const show = (scene: SceneKey): SceneState => ({
    scene,
    since: now,
    history: [...state.history, scene],
  })
  if (state.scene === 'ready') return state
  const shownFor = now - state.since
  if (input.done) return !state.scene || shownFor >= FINISH_MS ? show('ready') : state
  if (state.scene) {
    const wait = canShow(state.scene, input) ? HOLD_MS : MIN_MS
    if (shownFor < wait) return state
  }
  const next = pickScene(state, input)
  return next ? show(next) : state
}
