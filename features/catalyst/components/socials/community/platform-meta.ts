import type { CommunityPlatform } from '@/lib/api/agent-mode-community'

export interface PlatformMeta {
  label: string
  /** The platform's own brand colour, for its badge only. */
  color: string
  /** What a community is called there; empty when the platform has none we can read. */
  groupLabel: string
}

export const PLATFORM_META: Record<CommunityPlatform, PlatformMeta> = {
  reddit: { label: 'Reddit', color: '#FF4500', groupLabel: 'Subreddits' },
  quora: { label: 'Quora', color: '#B92B27', groupLabel: '' },
}
