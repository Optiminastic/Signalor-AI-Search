/**
 * How each Growth Agent tool reads for the owner, shared by the chat (what the
 * agent did for a reply) and the Runs tab (each step of a run).
 */

const TOOL_LABELS: Record<string, string> = {
  ask_owner: 'Asked you a question',
  offer_connect: 'Offered a tool to connect',
  show_shortcut: 'Added a shortcut',
  verify_reply: 'Checked the reply against your data',
  get_overview: 'Read the overview',
  read_dashboard: 'Read your dashboard',
  get_plan: 'Read this month’s plan',
  get_progress: 'Checked progress',
  get_positioning: 'Read the positioning report',
  get_prompt_presence: 'Checked prompt presence',
  get_keywords: 'Read keyword data',
  get_competitor_tracking: 'Compared against competitors',
  get_site_health: 'Checked site health',
  get_approvals: 'Read drafts waiting for you',
  get_outreach: 'Read outreach threads',
  get_guest_posts: 'Read guest-post sites',
  get_connections: 'Checked connected tools',
  get_activity: 'Read recent activity',
  get_indexing: 'Read indexing on Google',
  get_social: 'Read social presence',
  search_brand_knowledge: 'Searched brand knowledge',
  draft_outreach: 'Started outreach drafts',
  search_web: 'Searched the web',
  add_calendar_task: 'Added a task',
  remember: 'Saved a note to memory',
  forget: 'Removed a note from memory',
  skip_tasks: 'Skipped tasks',
  restore_tasks: 'Restored tasks',
  move_task: 'Moved a task',
  check_ranks_now: 'Started a rank check',
  refresh_keywords_now: 'Refreshed keywords',
  find_guest_sites: 'Looked for guest-post sites',
  check_social_now: 'Started a social check',
  check_indexing_now: 'Started an indexing check',
  list_routines: 'Read your routines',
  create_routine: 'Set up a routine',
  delete_routine: 'Deleted a routine',
  list_connected_apps: 'Checked your connected apps',
  find_app_actions: 'Looked up what an app can show',
  read_from_app: 'Read from a connected app',
  propose_app_write: 'Proposed a change for your approval',
  get_app_writes: 'Checked your proposed changes',
  get_article: 'Read your article',
  propose_article_edit: 'Proposed an edit to your article',
  pause_program: 'Paused the program',
  resume_program: 'Resumed the program',
  set_uplift_target: 'Changed your target',
  skip_channel: 'Skipped a kind of work',
  restore_channel: 'Restored a kind of work',
}

export function humanizeTool(tool: string): string {
  const words = tool.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function toolLabel(tool: string): string {
  return TOOL_LABELS[tool] ?? humanizeTool(tool)
}

/** What kind of work a tool is, so each step can carry the right icon. */
export type ToolFamily =
  | 'read'
  | 'web'
  | 'knowledge'
  | 'write'
  | 'plan'
  | 'memory'
  | 'check'
  | 'app'
  | 'routine'
  | 'settings'

const FAMILY: Record<string, ToolFamily> = {
  search_web: 'web',
  search_brand_knowledge: 'knowledge',
  draft_outreach: 'write',
  propose_article_edit: 'write',
  add_calendar_task: 'plan',
  skip_tasks: 'plan',
  restore_tasks: 'plan',
  move_task: 'plan',
  remember: 'memory',
  forget: 'memory',
  find_guest_sites: 'check',
  refresh_keywords_now: 'check',
  list_connected_apps: 'app',
  find_app_actions: 'app',
  read_from_app: 'app',
  propose_app_write: 'app',
  get_app_writes: 'app',
  list_routines: 'routine',
  create_routine: 'routine',
  delete_routine: 'routine',
  pause_program: 'settings',
  resume_program: 'settings',
  set_uplift_target: 'settings',
  skip_channel: 'settings',
  restore_channel: 'settings',
}

/** A tool's family; anything not listed that starts a check is one, and the rest read. */
export function toolFamily(tool: string): ToolFamily {
  return FAMILY[tool] ?? (/^check_.*_now$/.test(tool) ? 'check' : 'read')
}

export interface ToolStep {
  tool: string
  /** How many times in a row it ran. */
  times: number
  /** False when any of those runs did not work. */
  ok: boolean
}

/** The steps of a reply with repeats of the same tool in a row folded into one line. */
export function foldSteps(steps: { tool: string; ok: boolean }[]): ToolStep[] {
  const folded: ToolStep[] = []
  for (const step of steps) {
    const last = folded[folded.length - 1]
    if (last?.tool === step.tool) {
      last.times += 1
      last.ok = last.ok && step.ok
    } else {
      folded.push({ tool: step.tool, times: 1, ok: step.ok })
    }
  }
  return folded
}
