import type { Platform, Publication, PublishMode } from '@/lib/api/content-studio'

export const PLATFORM_LABEL: Record<Platform, string> = {
  wordpress: 'WordPress',
  shopify: 'Shopify',
  github: 'GitHub',
  webflow: 'Webflow',
  wix: 'Wix',
  hubspot: 'HubSpot',
  ghost: 'Ghost',
  webhook: 'Webhook',
}

export const MODE_LABEL: Record<PublishMode, string> = {
  draft: 'Draft',
  live: 'Live',
  scheduled: 'Scheduled',
}

type PubStatus = Publication['status']

export const PUB_STATUS: Record<PubStatus, { label: string; cls: string }> = {
  queued: { label: 'Queued', cls: 'bg-[var(--cat-hover)] text-[var(--cat-ink-2)]' },
  sending: { label: 'Sending…', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  done: { label: 'Sent', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  failed: { label: 'Failed', cls: 'bg-[#e04a3d]/12 text-[#e04a3d]' },
  unknown: { label: 'Check your site', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
}

/** "Draft on WordPress", "Live on Shopify", "Scheduled on WordPress for 12 Jan, 10:00". */
export function publicationSummary(p: Publication): string {
  const base = `${MODE_LABEL[p.mode]} on ${PLATFORM_LABEL[p.platform]}`
  if (p.mode !== 'scheduled' || !p.publish_at) return base
  const when = new Date(p.publish_at).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return `${base} for ${when}`
}

/** What the edit link opens, per platform. */
export function editLabel(p: Publication): string {
  return p.platform === 'github' ? 'Open pull request' : `Edit in ${PLATFORM_LABEL[p.platform]}`
}
