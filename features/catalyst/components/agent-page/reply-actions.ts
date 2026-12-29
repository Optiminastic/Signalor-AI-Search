import type { BoardTab } from '@/features/catalyst/components/agent-page/BoardTabs'

/** Each Workspace page's name, for links that open one (e.g. from the Activity log). */
export const TAB_LABELS: Record<BoardTab, string> = {
  overview: 'Overview',
  activity: 'Activity',
  articles: 'Articles',
  guest: 'Guest posts',
  keywords: 'Keywords',
  tracking: 'Tracking',
  social: 'Social',
  prompts: 'Prompts',
  business: 'Google Business',
  approvals: 'Approvals',
  indexing: 'Indexing',
  runs: 'Runs',
  brain: 'Brain',
  memory: 'Memory',
  report: 'Weekly report',
  integrations: 'Integrations',
}
