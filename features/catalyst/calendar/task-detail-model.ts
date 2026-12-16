import { isOwnerTask, statusMeta } from '@/features/catalyst/calendar/calendar-model'
import type { CalendarTask } from '@/lib/api/agent-mode-calendar'
import type { FlowStage, TaskFlow } from '@/lib/api/agent-mode-task-flow'

/**
 * The task detail dialog's pure view model. The live flow comes from the backend
 * (`GET .../tasks/<id>/flow/`); until it arrives, or on a backend without that
 * endpoint, the same journey is read from the task's own status so the dialog is
 * never empty. The wording mirrors the backend's `task_flow.py`.
 */

type StageKey = FlowStage['key']

const ORDER: StageKey[] = ['planned', 'drafting', 'review', 'sending', 'done']
const OWNER_ORDER: StageKey[] = ['planned', 'review', 'done']

const DOING: Record<string, [string, string]> = {
  owned_content: ['Publishing', 'Published'],
  satellite_content: ['Publishing', 'Published'],
  owned_social: ['Posting', 'Posted'],
}
const EMAIL: [string, string] = ['Sending', 'Sent']

function labels(channel: string): Record<StageKey, string> {
  if (isOwnerTask(channel)) {
    return {
      planned: 'Found by the agent',
      drafting: '',
      review: 'Your fix',
      sending: '',
      done: 'Verified fixed',
    }
  }
  const [doing, done] = DOING[channel] ?? EMAIL
  return {
    planned: 'Planned',
    drafting: 'Writing the draft',
    review: 'Your approval',
    sending: doing,
    done,
  }
}

interface Position {
  stage: StageKey
  state: 'current' | 'failed' | 'complete'
  note: string
}

const POSITIONS: Record<string, Position> = {
  done: { stage: 'done', state: 'complete', note: 'Done.' },
  skipped: { stage: 'planned', state: 'failed', note: 'Skipped.' },
  failed: { stage: 'drafting', state: 'failed', note: "The draft couldn't be written." },
  awaiting_approval: {
    stage: 'review',
    state: 'current',
    note: 'The draft is ready. Waiting for your approval.',
  },
  executing: { stage: 'drafting', state: 'current', note: 'The agent is writing the draft.' },
  ready: { stage: 'drafting', state: 'current', note: 'The agent is writing the draft.' },
}

const SCHEDULED: Position = {
  stage: 'planned',
  state: 'current',
  note: 'Scheduled. The agent drafts it ahead of its day.',
}

function position(task: CalendarTask): Position {
  if (isOwnerTask(task.channel)) {
    if (task.status === 'done') return POSITIONS.done
    if (task.status === 'skipped') return POSITIONS.skipped
    return { stage: 'review', state: 'current', note: 'Fix it on your site, then mark it done.' }
  }
  return POSITIONS[task.status] ?? SCHEDULED
}

/** The task's stages and what is happening now, from its status alone. */
export function stagesFromStatus(task: CalendarTask): { stages: FlowStage[]; note: string } {
  const pos = position(task)
  const order = isOwnerTask(task.channel) ? OWNER_ORDER : ORDER
  const names = labels(task.channel)
  const at = order.indexOf(pos.stage)
  const stages = order.map((key, index): FlowStage => {
    let state: FlowStage['state'] = 'upcoming'
    if (index < at || pos.state === 'complete') state = 'done'
    else if (index === at) state = pos.state === 'failed' ? 'failed' : 'current'
    return { key, label: names[key], state }
  })
  return { stages, note: pos.note }
}

export interface AgentHeadline {
  title: string
  detail: string
  /** The agent is on this task right now. */
  live: boolean
}

const STAGE_VERB: Record<StageKey, string> = {
  planned: 'Getting ready for',
  drafting: 'Writing the draft for',
  review: 'Preparing',
  sending: 'Sending',
  done: 'Wrapping up',
}

const RESTING: Record<string, Omit<AgentHeadline, 'live'>> = {
  planned: { title: 'Scheduled', detail: 'The agent starts on this ahead of its day.' },
  awaiting_approval: {
    title: 'Waiting for your approval',
    detail: 'Review the draft so the agent can carry on.',
  },
  done: { title: 'All done', detail: 'The agent finished this task.' },
  failed: { title: 'Stopped', detail: "This didn't go through. See the task flow." },
  skipped: { title: 'Skipped', detail: 'Restore it to put it back on the plan.' },
}

function liveHeadline(
  task: CalendarTask,
  flow: Pick<TaskFlow, 'stage' | 'note'> | null,
  site: string,
): AgentHeadline {
  const stage = flow ? flow.stage : position(task).stage
  return {
    title: `${STAGE_VERB[stage]} ${site || 'this task'}…`,
    detail: (flow ? flow.note : position(task).note) || 'This may take a few moments.',
    live: true,
  }
}

/** The "Agent in action" card's headline: what the agent is doing, or why it is resting. */
export function agentHeadline(
  task: CalendarTask,
  flow: Pick<TaskFlow, 'working' | 'stage' | 'note'> | null,
  site: string,
): AgentHeadline {
  if (flow ? flow.working : task.working) return liveHeadline(task, flow, site)
  const resting = RESTING[task.status] ?? {
    title: statusMeta(task.status).label,
    detail: flow ? flow.note : position(task).note,
  }
  return { ...resting, live: false }
}

/** Where the task is now, and how far along: "step 2 of 5". */
export function currentStage(
  task: CalendarTask,
  flow: Pick<TaskFlow, 'stage' | 'stages'> | null,
): { key: StageKey; step: number; total: number } {
  const stages = flow ? flow.stages : stagesFromStatus(task).stages
  const at = stages.findIndex(s => s.state === 'current' || s.state === 'failed')
  const step = at === -1 ? stages.length : at + 1
  return { key: flow ? flow.stage : (stages[at]?.key ?? 'done'), step, total: stages.length }
}
