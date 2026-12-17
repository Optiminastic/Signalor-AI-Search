import { z } from 'zod'

import { ApiError } from '@/lib/api/client'
import { KEYED_PLATFORMS, type KeyedPlatform, type Platform } from '@/lib/api/content-studio'

export interface BlogHelp {
  /** Empty when there's no key to paste (a webhook's secret is made for you). */
  keyLabel: string
  /** Where the owner makes the key, and what it needs. */
  keyHint: string
  site?: { label: string; placeholder: string; hint: string }
}

export const BLOG_HELP: Record<KeyedPlatform, BlogHelp> = {
  webflow: {
    keyLabel: 'Site API token',
    keyHint:
      'In Webflow: Site settings, Apps & integrations, API access, Generate API token. ' +
      'Give it Sites read, CMS read and CMS write.',
  },
  wix: {
    keyLabel: 'API key',
    keyHint:
      'At manage.wix.com/account/api-keys. Give it Manage Blog and Manage Ricos Documents, ' +
      'and access to this site.',
    site: {
      label: 'Site ID',
      placeholder: 'Paste the site ID or your site dashboard address',
      hint: 'The part after /dashboard/ in your Wix site dashboard address.',
    },
  },
  hubspot: {
    keyLabel: 'Service key',
    keyHint:
      'In HubSpot: Development, Keys, Service keys, Create service key. Give it the blog ' +
      'scopes to read blog settings and write and publish blog posts.',
  },
  ghost: {
    keyLabel: 'Admin API key',
    keyHint:
      'In Ghost Admin: Settings, Integrations, Add custom integration. Copy its Admin API key.',
    site: {
      label: 'Site address',
      placeholder: 'https://yourblog.com',
      hint: 'The address your Ghost site runs at.',
    },
  },
  webhook: {
    keyLabel: '',
    keyHint: '',
    site: {
      label: 'Webhook address',
      placeholder: 'https://yoursite.com/api/signalor',
      hint: 'We send it a signed test request now; it must answer with a 2xx status.',
    },
  },
}

export function isKeyed(platform: Platform): platform is KeyedPlatform {
  return (KEYED_PLATFORMS as readonly string[]).includes(platform)
}

const choicesSchema = z.object({
  choices: z.array(z.object({ id: z.string(), label: z.string() })).min(1),
})
export type BlogChoice = z.infer<typeof choicesSchema>['choices'][number]

/** The blogs to pick from when the account has several (a 409 from connect), else none. */
export function choicesFrom(error: unknown): BlogChoice[] {
  if (!(error instanceof ApiError) || error.status !== 409) return []
  const parsed = choicesSchema.safeParse(error.data)
  return parsed.success ? parsed.data.choices : []
}
