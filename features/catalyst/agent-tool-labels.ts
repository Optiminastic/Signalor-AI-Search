/**
 * How each Growth Agent tool reads for the owner, shared by the chat (what the
 * agent did for a reply) and the Runs tab (each step of a run).
 */

const TOOL_LABELS: Record<string, string> = {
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
}

export function humanizeTool(tool: string): string {
  const words = tool.replace(/_/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function toolLabel(tool: string): string {
  return TOOL_LABELS[tool] ?? humanizeTool(tool)
}
