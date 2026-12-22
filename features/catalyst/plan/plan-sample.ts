/**
 * Sample deliverables for the Plan tab while it runs on fake data (no backend yet).
 * They mirror the tech lead's wireframe, one per status, so every state shows.
 */
import type { SowQuota } from '@/features/catalyst/plan/plan-sow'
import type { Deliverable } from '@/features/catalyst/plan/plan-types'

export const SAMPLE_DELIVERABLES: Deliverable[] = [
  {
    id: 'sample-1',
    title: 'Organization & Person sameAs Schema',
    pillar: 'schema',
    owner: 'client_dev',
    status: 'impact_verified',
    sharedAt: '2026-11-02T00:00:00.000Z',
    liveAt: '2026-11-18T00:00:00.000Z',
    impactPoints: 8,
    agencyResponsibility: 'Generated JSON-LD & sameAs entity links',
    clientResponsibility: 'Deployed to homepage header via Shopify theme',
  },
  {
    id: 'sample-2',
    title: 'Fix robots.txt AI Bot Access',
    pillar: 'technical',
    owner: 'client_dev',
    status: 'awaiting_client',
    sharedAt: '2026-11-14T00:00:00.000Z',
    liveAt: null,
    impactPoints: null,
    agencyResponsibility: 'Audit and the robots.txt rules for AI crawlers',
    clientResponsibility: 'Deploy robots.txt to production',
  },
  {
    id: 'sample-3',
    title: 'Add 40–60w Direct Answer Blocks (Top 5 Pages)',
    pillar: 'content',
    owner: 'client_content',
    status: 'live_tracking',
    sharedAt: '2026-11-18T00:00:00.000Z',
    liveAt: '2026-11-22T00:00:00.000Z',
    impactPoints: null,
    agencyResponsibility: 'Briefs and AEO answer copy for each page',
    clientResponsibility: 'Editorial sign-off and CMS publish',
  },
  {
    id: 'sample-4',
    title: '20 Off-Page Citation & Reddit Placements',
    pillar: 'off_page',
    owner: 'agency',
    status: 'awaiting_client',
    sharedAt: '2026-11-20T00:00:00.000Z',
    liveAt: null,
    impactPoints: null,
    agencyResponsibility: 'Outreach, placements and citation tracking',
    clientResponsibility: 'Approve brand angle and PR quotes',
  },
  {
    id: 'sample-5',
    title: 'Product Page FAQPage JSON-LD',
    pillar: 'schema',
    owner: 'client_dev',
    status: 'ready_to_share',
    sharedAt: null,
    liveAt: null,
    impactPoints: null,
    agencyResponsibility: 'FAQPage JSON-LD for each product template',
    clientResponsibility: 'Add the markup to the product template',
  },
]

/**
 * Sample SOW quotas, mirroring the wireframe. `baseline` is work already delivered this
 * period; the plan's own live deliverables add to it (sameAs schema and the answer
 * blocks went live in November, giving the wireframe's 7/10 and 6/9).
 */
export const SAMPLE_SOW: SowQuota[] = [
  {
    pillar: 'technical_schema',
    title: 'Technical & Schema',
    scope: 'Crawlability, robots.txt, JSON-LD & sameAs',
    quotaLabel: '1 Audit + 10 Fixes / Qtr',
    quota: 10,
    period: 'quarter',
    baseline: 6,
    agencyResponsibility: 'Audit, schema specs & crawler verification',
    clientResponsibility: 'Dev team deployment & PR merge',
    estGeoLift: '+5 pts',
  },
  {
    pillar: 'content',
    title: 'On-Page & Content',
    scope: 'AEO answer blocks, blogs & page refreshes',
    quotaLabel: '4 New + 5 Refreshes / Mo',
    quota: 9,
    period: 'month',
    baseline: 5,
    agencyResponsibility: 'Briefs, AEO copywriting & FAQ blocks',
    clientResponsibility: 'Editorial feedback & CMS publish',
    estGeoLift: '+6 pts',
  },
  {
    pillar: 'off_page',
    title: 'Off-Page & Citations',
    scope: 'Cited domains, Reddit, Quora & listicles',
    quotaLabel: '20 Placements / Mo',
    quota: 20,
    period: 'month',
    baseline: 12,
    agencyResponsibility: 'Outreach, placements & citation tracking',
    clientResponsibility: 'Brand angle & PR quote approvals',
    estGeoLift: '+4 pts',
  },
  {
    pillar: 'reporting',
    title: 'Reporting & Governance',
    scope: 'Monthly QBR deck, lag review & prompt sync',
    quotaLabel: '1 Executive Report / Mo',
    quota: 1,
    period: 'month',
    baseline: 1,
    agencyResponsibility: 'Insights narrative & impact attribution',
    clientResponsibility: 'Monthly alignment & priority sign-off',
    estGeoLift: 'Retention',
  },
]
