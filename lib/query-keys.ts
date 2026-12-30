/**
 * Centralized query keys. Group by feature so cache invalidation has a single source of truth.
 */
export const queryKeys = {
  auth: {
    session: ['auth', 'session'] as const,
  },
  user: {
    me: ['user', 'me'] as const,
    byId: (id: string) => ['user', id] as const,
  },
  catalyst: {
    orgs: (email: string) => ['catalyst', 'orgs', email] as const,
    runs: (orgId: number, email: string) => ['catalyst', 'runs', orgId, email] as const,
    visibility: (slug: string) => ['catalyst', 'visibility', slug] as const,
    contentDrafts: (slug: string) => ['catalyst', 'content-drafts', slug] as const,
    contentGaps: (slug: string) => ['catalyst', 'content-gaps', slug] as const,
    masterSow: (slug: string) => ['catalyst', 'master-sow', slug] as const,
    contentCalendar: (slug: string, start: string) =>
      ['catalyst', 'content-calendar', slug, start] as const,
    contentDraft: (slug: string, id: number) => ['catalyst', 'content-draft', slug, id] as const,
    competitors: (slug: string) => ['catalyst', 'competitors', slug] as const,
    brandProfile: (orgSlug: string) => ['catalyst', 'brand-profile', orgSlug] as const,
    credits: (email: string) => ['catalyst', 'credits', email] as const,
    planCatalogue: (email: string) => ['catalyst', 'plan-catalogue', email] as const,
    prompts: (slug: string) => ['catalyst', 'prompts', slug] as const,
    entityResolution: (slug: string | undefined) =>
      ['catalyst', 'entity-resolution', slug] as const,
    promptResult: (slug: string, trackId: number, resultId: number) =>
      ['catalyst', 'prompt-result', slug, trackId, resultId] as const,
    /** Keyed on the newest answer, so a new run fetches the texts again. */
    promptTexts: (slug: string, trackId: number, newestId: number) =>
      ['catalyst', 'prompt-texts', slug, trackId, newestId] as const,
    recommendations: (slug: string) => ['catalyst', 'recommendations', slug] as const,
    sitemap: (slug: string) => ['catalyst', 'sitemap', slug] as const,
    backlinks: (slug: string) => ['catalyst', 'backlinks', slug] as const,
    tasks: (email: string) => ['catalyst', 'tasks', email] as const,
    agentPlan: (slug: string) => ['catalyst', 'agent-plan', slug] as const,
    technicalChecks: (slug: string) => ['catalyst', 'technical-checks', slug] as const,
    projection: (slug: string) => ['catalyst', 'projection', slug] as const,
    integrations: (email: string, orgId: number) =>
      ['catalyst', 'integrations', email, orgId] as const,
    worldVisibility: (slug: string) => ['catalyst', 'world-visibility', slug] as const,
    /** The raw competitor matrix (useCompetitorMatrix caches a reshaped copy under its own key). */
    visibilityMatrix: (slug: string) => ['catalyst', 'visibility-matrix', slug] as const,
    rankings: (slug: string) => ['catalyst', 'rankings', slug] as const,
  },
  runs: {
    byOrg: (orgId: number) => ['runs', 'org', orgId] as const,
    byEmail: (email: string) => ['runs', 'email', email] as const,
  },
  /** Agent mode (ranking-be apps.growth_agent), keyed on the org slug from the URL. */
  agentMode: {
    all: (orgSlug: string) => ['agent-mode', orgSlug] as const,
    program: (orgSlug: string) => ['agent-mode', orgSlug, 'program'] as const,
    chats: (orgSlug: string) => ['agent-mode', orgSlug, 'chats'] as const,
    chat: (orgSlug: string, chatId: string) => ['agent-mode', orgSlug, 'chats', chatId] as const,
    approvals: (orgSlug: string) => ['agent-mode', orgSlug, 'approvals'] as const,
    planActions: (orgSlug: string) => ['agent-mode', orgSlug, 'plan-actions'] as const,
    planCalendar: (orgSlug: string) => ['agent-mode', orgSlug, 'plan-calendar'] as const,
    runs: (orgSlug: string) => ['agent-mode', orgSlug, 'runs'] as const,
    run: (orgSlug: string, runId: number) => ['agent-mode', orgSlug, 'runs', runId] as const,
    routines: (orgSlug: string) => ['agent-mode', orgSlug, 'routines'] as const,
    memories: (orgSlug: string) => ['agent-mode', orgSlug, 'memories'] as const,
    brain: (orgSlug: string) => ['agent-mode', orgSlug, 'brain'] as const,
    status: (orgSlug: string) => ['agent-mode', orgSlug, 'status'] as const,
    moreApps: (orgSlug: string) => ['agent-mode', orgSlug, 'more-apps'] as const,
    appWrites: (orgSlug: string) => ['agent-mode', orgSlug, 'app-writes'] as const,
    taskFlow: (orgSlug: string, taskId: number) =>
      ['agent-mode', orgSlug, 'task-flow', taskId] as const,
    activity: (orgSlug: string) => ['agent-mode', orgSlug, 'activity'] as const,
    finders: (orgSlug: string) => ['agent-mode', orgSlug, 'finders'] as const,
    gmail: (orgSlug: string) => ['agent-mode', orgSlug, 'gmail'] as const,
    indexing: (orgSlug: string) => ['agent-mode', orgSlug, 'indexing'] as const,
    guestPosts: (orgSlug: string) => ['agent-mode', orgSlug, 'guest-posts'] as const,
    keywords: (orgSlug: string) => ['agent-mode', orgSlug, 'keywords'] as const,
    keywordTools: (orgSlug: string) => ['agent-mode', orgSlug, 'keyword-tools'] as const,
    rankTracking: (orgSlug: string) => ['agent-mode', orgSlug, 'rank-tracking'] as const,
    weeklyReports: (orgSlug: string) => ['agent-mode', orgSlug, 'weekly-reports'] as const,
    satelliteRanks: (orgSlug: string) => ['agent-mode', orgSlug, 'satellite-ranks'] as const,
    social: (orgSlug: string) => ['agent-mode', orgSlug, 'social'] as const,
    promptPresence: (orgSlug: string) => ['agent-mode', orgSlug, 'prompt-presence'] as const,
    communityReplies: (orgSlug: string, platform: string) =>
      ['agent-mode', orgSlug, 'community-replies', platform] as const,
    community: (orgSlug: string, platform: string) =>
      ['agent-mode', orgSlug, 'community', platform] as const,
    businessProfile: (orgSlug: string) => ['agent-mode', orgSlug, 'business-profile'] as const,
    action: (orgSlug: string, actionId: string) =>
      ['agent-mode', orgSlug, 'actions', actionId] as const,
  },
  backlinks: {
    auto: (slug: string) => ['backlinks', 'auto', slug] as const,
    schedule: (slug: string) => ['backlinks', 'schedule', slug] as const,
  },
} as const
