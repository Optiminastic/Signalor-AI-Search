/**
 * The Plan tab's data shapes: deliverables on a 30-60-90 day roadmap, each with a
 * three-date forecast (shared, live, impact). Matches the spec in
 * ranking-be/.planning/specs/plan-tab.md so the sample store can be swapped for the
 * API later without touching the screens.
 */

export type Pillar = 'technical' | 'content' | 'schema' | 'off_page'

export type Owner = 'agency' | 'client_dev' | 'client_content'

export type DeliverableStatus =
  | 'ready_to_share'
  | 'awaiting_client'
  | 'live_tracking'
  | 'impact_verified'

export interface Deliverable {
  id: string
  title: string
  pillar: Pillar
  owner: Owner
  status: DeliverableStatus
  /** ISO, set by Share; null until shared. */
  sharedAt: string | null
  /** ISO, set when Verify confirms it's live; null until then. */
  liveAt: string | null
  /** Measured visibility change in points; null until measured. */
  impactPoints: number | null
  agencyResponsibility: string
  clientResponsibility: string
}

/** Median client turnaround in days, per lag group. */
export interface PillarLags {
  techSchema: number
  content: number
  offPage: number
}

export const PILLAR_LABEL: Record<Pillar, string> = {
  technical: 'Technical',
  content: 'Content',
  schema: 'Schema',
  off_page: 'Off-Page',
}

export const STATUS_LABEL: Record<DeliverableStatus, string> = {
  ready_to_share: 'Ready to Share',
  awaiting_client: 'Awaiting Client',
  live_tracking: 'Live · Tracking',
  impact_verified: 'Impact Verified',
}

/** Owner labels: agencies work for a client; brands run their own site. */
export const OWNER_LABEL: Record<'agency' | 'brand', Record<Owner, string>> = {
  agency: { agency: 'Agency', client_dev: 'Client Dev', client_content: 'Client Content' },
  brand: { agency: 'You', client_dev: 'Developer', client_content: 'Content' },
}
