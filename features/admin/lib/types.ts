// Shapes returned by the backend console API (apps/admin_console).

export type Paged<T> = { count: number; page: number; page_size: number; results: T[] }

export type SeriesPoint = { date: string; value: number }

export type Overview = {
  directory_connected: boolean
  users: {
    total: number
    signups_7d: number
    signups_30d: number
    active_7d: number
    active_30d: number
    near_limit: number
    with_overrides: number
  }
  revenue: {
    paying_customers: number
    by_plan: { plan: string; label: string; count: number }[]
    estimated_mrr_gbp: number
    new_paid_30d: number
    past_due: number
    canceled_30d: number
  }
  runs: { last_24h: number; failed_24h: number; completed_24h: number; stuck: number }
  llm: { spend_30d_usd: number }
  series: { signups_30d: SeriesPoint[]; llm_spend_30d: SeriesPoint[] }
  top_spenders: {
    email: string
    plan_label: string
    llm_spend_30d: number
    ai_budget_pct: number | null
  }[]
}

export type Deletion = { state: 'running' | 'failed' | 'done' | 'none'; error: string }

export type UserRow = {
  email: string
  name: string
  signed_up_at: string | null
  last_active_at: string | null
  email_verified: boolean | null
  account_type: string
  agency_name: string
  is_internal: boolean
  is_free_email: boolean
  plan: string
  plan_label: string
  subscription_status: string
  current_period_end: string | null
  brands: number
  analyses_30d: number
  llm_spend_30d: number
  ai_budget_usd: number | null
  ai_budget_pct: number | null
  near_limit: boolean
  overrides: string[]
  /** Set while the account is being deleted, or when that just failed. */
  deletion?: Deletion | null
}

export type UserList = Paged<UserRow> & { directory_connected: boolean }

export type Override = {
  value: number
  reason: string
  expires_at: string | null
  created_by: string
  updated_at: string
}

export type Meter = {
  key: string
  label: string
  used: number
  limit: number | null
  plan_limit: number | null
  unit: 'count' | 'usd'
  window: string
  scope: 'account' | 'brand'
  brand: string
  override: Override | null
  remaining: number | null
  pct: number | null
}

export type Usage = {
  enforced: boolean
  is_internal: boolean
  regenerations_per_fix: {
    limit: number | null
    plan_limit: number | null
    override: Override | null
  }
  meters: Meter[]
}

export type CreditEvent = {
  at: string
  kind: 'analysis' | 'autofix' | 'prompts'
  label: string
  brand: string
  units: number
  unit: string
  cost_usd: number | null
  status: string
}

export type CreditHistory = {
  page: number
  page_size: number
  has_more: boolean
  results: CreditEvent[]
}

export type BrandSummary = {
  name: string
  slug: string
  url: string
  platform: string
  created_at: string
  latest_run: { status: string; score: number | null; created_at: string; error?: string } | null
  runs_30d: number
  spend_30d: number
  integrations: string[]
}

export type CustomerHealth = 'healthy' | 'new' | 'at_risk' | 'churned'

export type BrandInsight = {
  name: string
  slug: string
  url: string
  setup: { steps: Array<{ id: string; label: string; done: boolean }>; done: number; total: number }
  integrations: Array<{ provider: string; label: string; active: boolean; connected_at: string }>
  usage: {
    runs_30d: number
    runs_prev_30d: number
    actions_done: number
    actions_verified: number
    actions_open: number
    growth_agent: string | null
  }
  results: {
    score: number | null
    score_30d_ago: number | null
    first_score: number | null
    mention_rate: number | null
    mention_rate_first: number | null
    prompts_tracked: number
  }
}

export type UserInsights = {
  health: { status: CustomerHealth; reasons: string[] }
  setup_summary: { done: number; total: number } | null
  brands: BrandInsight[]
  problems: Array<{ at: string; kind: string; brand: string; text: string; detail: string }>
  billing: {
    renews_at: string | null
    failed_payments_30d: number
    failed_payments_total: number
    refunds: number
    last_payment_at: string | null
  }
  source: {
    referral: { referrer_email: string; code: string; status: string } | null
    leads: Array<{ kind: 'growth' | 'enterprise'; created_at: string; status: string }>
  }
}

export type UserDetail = {
  insights: UserInsights
  profile: {
    email: string
    name: string
    signed_up_at: string | null
    last_active_at: string | null
    email_verified: boolean | null
    account_type: string
    agency_name: string
    job_role: string
    phone_masked: string
    is_internal: boolean
    is_free_email: boolean
    in_sign_in_directory: boolean
  }
  subscription: {
    plan: string
    plan_label: string
    price_gbp: number | null
    status: string
    is_active: boolean
    current_period_end: string | null
    currency: string
    created_at: string
    deactivated_at: string | null
  } | null
  invoices: { created_at: string; amount: string; currency: string; status: string; plan: string }[]
  brands: BrandSummary[]
  lifetime_llm_spend_usd: number
  team: { email: string; role: string; status: string; created_at: string }[]
  overrides: {
    limit_key: string
    label: string
    value: number
    reason: string
    expires_at: string | null
    is_active: boolean
    created_by: string
    created_at: string
    updated_at: string
  }[]
  timeline: { at: string; kind: string; text: string }[]
  blocks: BlockEvent[]
  notes: StaffNote[]
  drip: UserDrip | null
}

export type BrandRow = BrandSummary & {
  owner_email: string
  growth_program: { status: string; kill_switch: boolean } | null
}

export type AuditRow = {
  created_at: string
  actor_email: string
  action: string
  action_label: string
  target: string
  detail: Record<string, unknown>
  ip_address: string | null
}

export const LIMIT_KEYS: { key: string; label: string; unit: 'count' | 'usd'; hint: string }[] = [
  { key: 'max_brands', label: 'Brands', unit: 'count', hint: '0 = unlimited' },
  { key: 'max_prompts', label: 'Tracked prompts', unit: 'count', hint: 'At least 1' },
  {
    key: 'max_analyses_per_month',
    label: 'Analyses / 30 days (per brand)',
    unit: 'count',
    hint: '0 = unlimited',
  },
  {
    key: 'max_autofixes_per_month',
    label: 'Auto-fixes / 30 days (per brand)',
    unit: 'count',
    hint: '0 = unlimited',
  },
  {
    key: 'max_autofixes_per_day',
    label: 'Auto-fixes / day (per brand)',
    unit: 'count',
    hint: '0 = unlimited',
  },
  {
    key: 'max_autofix_regens',
    label: 'Regenerations per fix',
    unit: 'count',
    hint: '0 = unlimited',
  },
  {
    key: 'max_llm_spend_usd',
    label: 'AI budget / 30 days (USD)',
    unit: 'usd',
    hint: '0 = unlimited',
  },
]

// ── Phase 2: money, funnel, trends ──
export type CostSource = { key: string; label: string; usd: number; in_budget: boolean }
export type CostAccount = {
  email: string
  plan_label: string
  revenue_gbp: number
  cost_usd: number
  ai_cost_usd: number
  signals_cost_usd: number
  cost_gbp: number
  margin_gbp: number
  margin_pct: number | null
  unconverted_payments: number
}
export type Costs = {
  days: number
  fx: { usd_to_gbp: number; rates: Record<string, number> }
  totals: {
    cost_usd: number
    cost_gbp: number
    internal_cost_usd: number
    revenue_gbp: number
    margin_gbp: number
    margin_pct: number | null
    unconverted_payments: number
    outside_budget_usd: number
  }
  sources: CostSource[]
  series: Array<{ date: string } & Record<string, number>>
  accounts: CostAccount[]
}

export type RevenueMonth = {
  month: string
  revenue_gbp: number
  payments: number
  unconverted: number
  new_subs: number
  cancelled: number
}
export type Revenue = {
  months: RevenueMonth[]
  collected_30d_gbp: number
  collected_30d_by_plan: Array<{ plan: string; label: string; gbp: number }>
  active: {
    count: number
    estimated_mrr_gbp: number
    by_plan: Array<{ plan: string; label: string; count: number; list_price_gbp: number | null }>
  }
  payment_problems: Array<{
    email: string
    plan_label: string
    status: string
    current_period_end: string | null
    since: string | null
  }>
  renewals_14d: Array<{
    email: string
    plan_label: string
    current_period_end: string
    list_price_gbp: number | null
  }>
  fx: { rates: Record<string, number> }
}

export type FunnelStep = {
  key: string
  label: string
  count: number
  pct_of_signups: number | null
  pct_of_previous: number | null
}
export type FunnelMedians = {
  to_brand: number | null
  to_first_analysis: number | null
  to_paid: number | null
}
export type Funnel = {
  days: number
  directory_connected: boolean
  steps: FunnelStep[]
  median_hours: FunnelMedians
  median_hours_estimated: FunnelMedians
  timing_sample: { recorded: number; estimated: number }
  weeks: Array<{
    week_start: string
    signups: number
    brand: number
    analysis: number
    analysis_complete: number
    paid: number
  }>
  stalled: Array<{ email: string; signed_up_at: string; stuck_at: string }>
}

export type DailyMetricRow = {
  date: string
  signups: number
  new_brands: number
  analyses: number
  analyses_failed: number
  autofixes: number
  new_paid: number
  cancellations: number
  llm_cost_usd: number
  signals_cost_usd: number
  revenue_gbp: number
  revenue_unconverted: number
  total_customers: number | null
  paying_customers: number | null
  active_7d: number | null
  past_due: number | null
  estimated_mrr_gbp: number | null
  paying_by_plan: Record<string, number> | null
}
export type DailyMetrics = { days: number; last_computed_at: string | null; rows: DailyMetricRow[] }

// ── Phase 3: operations ──
export type HealthStatus = 'ok' | 'warn' | 'down' | 'unknown'
export type ServiceCheck = {
  key: string
  label: string
  status: HealthStatus
  detail: string
  last_seen: string | null
}
export type RunRow = {
  slug: string
  email: string
  brand: string
  status: string
  phase: string
  progress: number
  created_at: string
  updated_at: string
  error: string
}
export type SystemHealth = {
  checked_at: string
  overall: HealthStatus
  services: ServiceCheck[]
  pipeline: {
    last_24h: Record<string, number>
    failure_rate_24h: number | null
    median_minutes_7d: number | null
    failed_7d: number
    stuck: RunRow[]
    recent_failures: RunRow[]
  }
  growth_problems: Array<{ key: string; message: string }>
}

export type ProviderBalance = {
  key: string
  label: string
  configured: boolean
  status: HealthStatus | 'unconfigured'
  summary: string
  remaining: number | null
  limit: number | null
  unit: string
  detail: string
  dashboard: string
}
export type ProviderBalances = { checked_at: string; providers: ProviderBalance[] }

export type GrowthRow = {
  brand: string
  slug: string
  owner_email: string
  status: string
  kill_switch: boolean
  last_tick_at: string | null
  stale: boolean
  awaiting_approval: number
  approved_waiting: number
  needs_reconciliation: number
  failed: number
  outreach_30d: number
  replies_30d: number
  created_at: string
}
export type GrowthOverview = {
  programs: {
    total: number
    by_status: Record<string, number>
    running: number
    kill_switched: number
    stale: number
  }
  actions: {
    awaiting_approval: number
    approved_waiting_to_send: number
    needs_reconciliation: number
    failed_total: number
    succeeded_7d: number
    failed_7d: number
    by_kind_7d: Array<{ kind: string; label: string; succeeded: number; failed: number }>
  }
  outreach_30d: { sent: number; replied: number; opted_out: number; reply_rate: number | null }
  rows: GrowthRow[]
}

export type Money = { currency: string; amount: number }
export type ReferralsData = {
  referrals: {
    codes: number
    referrals: {
      total: number
      last_30d: number
      pending: number
      paid: number
      cancelled: number
      conversion_pct: number | null
    }
    rewards: { pending: number; applied: number; revoked: number; stuck_refunds: number }
    top_referrers: Array<{ referrer_email: string; total: number; paid: number; last: string }>
    recent: Array<{
      referrer_email: string
      referee_email: string
      status: string
      created_at: string
      paid_at: string | null
    }>
  }
  partners: {
    total: number
    active: number
    owed: Money[]
    paid_out: Money[]
    oldest_pending_at: string | null
    payouts_due: Array<{
      code: string
      name: string
      method: string
      currency: string
      amount: number
      commissions: number
    }>
    rows: Array<{
      email: string
      name: string
      code: string
      status: string
      commission_percent: number
      active_attributions: number
      paying_referrals: number
      owed: Money[]
      last_payout_at: string | null
      created_at: string
    }>
  }
}

// ── Phase 4: alerts, blocks, actions ──
export type BlockEvent = {
  email: string
  limit_key: string
  label: string
  message: string
  created_at: string
}
export type Blocks = {
  days: number
  total: number
  by_limit: Array<{ key: string; label: string; count: number }>
  top_accounts: Array<{ email: string; count: number; last: string; limits: string[] }>
  page: number
  page_size: number
  results: BlockEvent[]
}
export type AlertSeverity = 'critical' | 'warning' | 'info'
export type Alert = {
  id: number
  key: string
  kind: string
  severity: AlertSeverity
  title: string
  detail: string
  link: string
  first_seen_at: string
  last_seen_at: string
  resolved_at: string | null
  acknowledged_by: string
  acknowledged_at: string | null
}
export type AlertList = {
  state: 'open' | 'resolved'
  open_counts: Partial<Record<AlertSeverity, number>>
  last_checked_at: string | null
  results: Alert[]
}
export type Me = {
  username: string
  email: string
  /** Admins can manage staff access and delete customer accounts. */
  is_admin: boolean
  open_alerts: Partial<Record<AlertSeverity, number>>
  /** Lead-gen submissions nobody has handled yet (both forms). */
  new_leads?: number
  /** Backlink requests nobody has picked up yet. */
  new_backlink_requests?: number
}

// ── Leads (lead-gen forms) ──
export type LeadKind = 'growth' | 'enterprise'
export type Choice = { value: string; label: string }

export type GrowthLeadRow = {
  id: number
  created_at: string
  status: string
  full_name: string
  email: string
  company_name: string
  website: string
  service: string
  services: string[]
  goals: string
}

export type EnterpriseLeadRow = {
  id: number
  created_at: string
  status: string
  brand_name: string
  email: string
  website: string
  prompts_required: number | null
  brands_count: number | null
  team_size: string
  support_level: string
  current_investment: string
  preferred_currency: string
  ai_engines: string[]
}

// ── Customers asking for a backlink on a site we don't sell ──
export type BacklinkRequestRow = {
  id: number
  created_at: string
  domain: string
  brand: string
  brand_url: string
  requested_by: string
  prompts: number
  status: string
  /** For sale in the Marketplace now, so the customer already sees its price. */
  listed: boolean
}

export type BacklinkRequestsPage = Paged<BacklinkRequestRow> & { statuses: Choice[]; new: number }

export type LeadsPage<T> = Paged<T> & {
  kind: LeadKind
  statuses: Choice[]
  services: Choice[]
  new: Record<LeadKind, number>
}

// ── Phase 5 ──
export type StaffNote = {
  id: number
  body: string
  author_email: string
  created_at: string
  edited: boolean
  earlier_versions: Array<{ body: string; author_email: string; created_at: string }>
}
export type DripSend = {
  step: number
  subject: string
  sent_at: string
  success: boolean
  error: string
}
export type UserDrip = {
  current_step: number
  total_steps: number
  entered_at: string
  suppressed: boolean
  suppressed_reason: string
  sends: DripSend[]
}
export type DripOverview = {
  days: number
  total_steps: number
  people: {
    in_sequence: number
    finished: number
    stopped: number
    stopped_by_reason: Array<{ reason: string; count: number }>
    entered_in_window: number
  }
  steps: Array<{ step: number; sent: number; failed: number }>
  failing: Array<{
    email: string
    step: number
    failures: number
    gives_up_at: number
    last_sent_at: string | null
    updated_at: string
  }>
  recent_failures: Array<{ email: string; step: number; sent_at: string; error: string }>
}

// ── AI usage ──
export type AIUsageTotals = {
  spend_usd: number
  calls: number
  failed_calls: number
  tokens_in: number
  tokens_out: number
  cached_tokens: number
  avg_cost_per_call_usd: number
  avg_duration_ms: number
}
export type AIUsageShare = {
  key: string
  label: string
  spend_usd: number
  calls: number
  share_pct: number
}
export type AIUsageDay = { date: string; spend_usd: number; calls: number }
export type AISpike = { last_24h_usd: number; baseline_daily_usd: number }
export type AIUsageRow = {
  email: string
  known_account: boolean
  plan: string
  plan_label: string
  is_internal: boolean
  spend_usd: number
  calls: number
  failed_calls: number
  tokens: number
  analyses: number
  top_feature: string
  top_feature_label: string
  last_used_at: string | null
  budget_usd: number | null
  budget_spent_30d_usd: number
  budget_pct: number | null
  spike: AISpike | null
}
export type AIUsageList = {
  days: number
  tracking_since: string | null
  totals: AIUsageTotals & {
    active_users: number
    unattributed_usd: number
    top10_share_pct: number
    near_budget_users: number
    spiking_users: number
  }
  daily: AIUsageDay[]
  features: AIUsageShare[]
  models: AIUsageShare[]
  count: number
  page: number
  page_size: number
  results: AIUsageRow[]
}
export type AIUsageAccount = {
  email: string
  days: number
  tracking_since: string | null
  totals: AIUsageTotals
  daily: AIUsageDay[]
  features: AIUsageShare[]
  models: AIUsageShare[]
  top_runs: Array<{
    run_id: number
    slug: string
    url: string
    status: string
    started_at: string | null
    spend_usd: number
    calls: number
  }>
  recent_calls: Array<{
    at: string
    feature: string
    feature_label: string
    purpose: string
    model: string
    tokens_in: number
    tokens_out: number
    cost_usd: number
    duration_ms: number
    ok: boolean
    web_search: boolean
  }>
  budget: { window_days: number; limit_usd: number | null; spent_usd: number; pct: number | null }
  spike: AISpike | null
}

// ── Team & access ──
export type TeamMember = {
  id: number
  username: string
  email: string
  name: string
  role: 'admin' | 'staff'
  active: boolean
  joined_at: string
  last_login_at: string | null
}
export type TeamInvite = {
  id: number
  email: string
  role: 'admin' | 'staff'
  invited_by: string
  created_at: string
  expires_at: string
  status: 'pending' | 'expired'
}
export type Team = {
  members: TeamMember[]
  invites: TeamInvite[]
  invite_ttl_days: number
  can_manage: boolean
  me: number
}
export type InviteLookup = {
  email: string
  role: 'admin' | 'staff'
  expires_at: string
  returning_username: string | null
}

export type BacklinkVendor = {
  slug: string
  name: string
  enabled: boolean
  /** Customer orders go through a vendor integration; without one the vendor stays off. */
  integrated: boolean
  homepage_url: string
  domains: number
  currency: string
  wholesale_min: number | null
  wholesale_max: number | null
  retail_min: number | null
  retail_max: number | null
  catalog_refreshed_at: string | null
  orders: number
  paid_orders: number
  open_orders: number
  spend_gbp: number
  revenue_gbp: number
  margin_gbp: number
  margin_pct: number | null
  unconverted: number
}

export type BacklinkOrderRow = {
  id: number
  email: string
  vendor: string
  vendor_slug: string
  domain: string
  link_type: string
  status: string
  status_label: string
  price: number | null
  est_cost: number | null
  currency: string
  created_at: string
  ordered_at: string | null
  delivered_at: string | null
  proof_url: string
  error: string
  stuck: boolean
}

export type BacklinkOverview = {
  days: number
  totals: {
    vendors: number
    vendors_enabled: number
    domains: number
    orders: number
    paid_orders: number
    open_orders: number
    stuck_orders: number
    spend_gbp: number
    revenue_gbp: number
    margin_gbp: number
    margin_pct: number | null
    unconverted: number
  }
  vendors: BacklinkVendor[]
  stuck: BacklinkOrderRow[]
  recent_orders: BacklinkOrderRow[]
  stuck_grace_days: number
}

export type BacklinkDomain = {
  id: number
  vendor: string
  vendor_slug: string
  domain: string
  title: string
  link_type: string
  link_type_label: string
  domain_authority: number | null
  domain_rank: number | null
  monthly_traffic: number | null
  do_follow: boolean
  /** Follow, NoFollow, Sponsored or UGC. */
  link_rel: string
  link_rel_label: string
  domain_type: string | null
  domain_type_label: string | null
  spam_score: number | null
  country: string
  language: string
  wholesale: number | null
  /** null = not priced yet, so not shown to customers. */
  retail: number | null
  margin: number | null
  margin_pct: number | null
  currency: string
  lead_time_days: number
  orders: number
  niche_tags: string[]
  /** The vendor's listing ID; needed for vendors whose orders go through an integration. */
  sku: string
  /** Our cost per point of DA, in the domain's currency. */
  cost_per_da: number | null
  /** Times AI answers cited this domain, across every tracked prompt. */
  ai_citations: number
  /** DataForSEO's independent backlink numbers; null until looked up. */
  strength: BacklinkStrength | null
  last_seen_at: string | null
}

export type BacklinkStrength = {
  referring_domains: number
  backlinks: number
  rank: number
  fetched_at: string
  stale: boolean
}

export type BacklinkMetricsRun = {
  vendor: string
  by: string
  finished_at: string
  domains: number
  checked: number
  remaining: number
  already_fresh: number
  api_calls: number
  error: string | null
}

export type BacklinkMetricsStatus = {
  domains: number
  fresh: number
  stale: number
  configured: boolean
  running: boolean
  last_run: BacklinkMetricsRun | null
  per_run: number
}

export type BacklinkDomainList = {
  count: number
  page: number
  page_size: number
  results: BacklinkDomain[]
  vendors: { slug: string; name: string }[]
  link_types: { value: string; label: string }[]
  link_rels: { value: string; label: string }[]
  domain_types: { value: string; label: string }[]
  countries: { value: string; label: string }[]
  niches: { value: string; label: string }[]
  metrics: BacklinkMetricsStatus
}

// ── Vendor work requests ──

export type VendorOrderRow = {
  id: number
  domain: string
  link_type: 'follow' | 'nofollow'
  target_url: string
  anchor_text: string
  status: string
  customer_email: string
  created_at: string
}

export type VendorRequestState = 'open' | 'closed' | 'cancelled' | 'expired'

export type VendorRequestSummary = {
  id: number
  state: VendorRequestState
  message: string
  due_on: string | null
  overdue: boolean
  contact_email: string
  created_by: string
  created_at: string
  expires_at: string
  first_opened_at: string | null
  last_opened_at: string | null
  closed_at: string | null
  counts: {
    total: number
    submitted: number
    verified: number
    approved: number
    needs_review: number
  }
}

export type VendorRequestList = {
  vendor: { slug: string; name: string }
  contact_email: string
  email_configured: boolean
  requests: VendorRequestSummary[]
  open_orders: VendorOrderRow[]
}

export type VendorWorkItemRow = {
  id: number
  order: VendorOrderRow
  vendor_status: '' | 'in_progress' | 'published' | 'cannot_do'
  live_url: string
  published_on: string | null
  vendor_note: string
  vendor_updated_at: string | null
  check_status: 'not_checked' | 'checking' | 'found' | 'wrong_rel' | 'not_found' | 'error'
  check_detail: string
  checked_at: string | null
  review: 'pending' | 'approved' | 'sent_back'
  review_note: string
  reviewed_by: string
  reviewed_at: string | null
}

export type VendorRequestDetail = VendorRequestSummary & { items: VendorWorkItemRow[] }

export type VendorActivityRow = {
  id: number
  at: string
  actor: 'vendor' | 'staff' | 'system'
  actor_email: string
  action: string
  label: string
  request_id: number | null
  item_id: number | null
  detail: Record<string, unknown>
}

export type VendorActivityPage = {
  count: number
  page: number
  page_size: number
  results: VendorActivityRow[]
}

/** GET /users/<email>/credits/ — the account's backlink credit wallet. */
export interface CreditEntry {
  id: number
  kind: 'plan_grant' | 'order_hold' | 'order_release' | 'staff_adjustment'
  kind_label: string
  delta: number
  balance_after: number
  note: string
  created_at: string
}

export interface CreditWallet {
  email: string
  balance: number
  history: CreditEntry[]
}

export interface WaitingOrder {
  id: number
  domain: string
  target_url: string
  anchor_text: string
  credits: number
  created_at: string
  /** ready: can be sent · unclear: a send's outcome is unknown, record it first. */
  state: 'ready' | 'unclear'
  problem: string
}
