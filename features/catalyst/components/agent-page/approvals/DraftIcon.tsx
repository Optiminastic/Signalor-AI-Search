import { CornerDownRight, FileText, Mail, MessageSquareText, type LucideIcon } from 'lucide-react'

import {
  ARTICLE_VIOLET,
  DRAFT_INK,
  EMAIL_BLUE,
  FOLLOW_UP_TEAL,
} from '@/features/catalyst/components/agent-page/approvals/draft-colors'
import { InstagramFilled, Linkedin, Twitter } from '@/lib/icons'

interface DraftIconProps {
  /** The action's kind, e.g. `publish_social_post`. */
  kind: string
  /** The social platform, when the draft is a post and the platform is known. */
  platform?: string
  size?: 'sm' | 'md'
}

interface Look {
  icon: LucideIcon
  /** The icon's colour; the tile behind it is a light tint of the same colour. */
  color: string
  /** Brand marks are filled shapes; the rest are outlines. */
  filled?: boolean
}

const INK = DRAFT_INK

const PLATFORMS: Record<string, Look> = {
  linkedin: { icon: Linkedin, color: '#0a66c2', filled: true },
  instagram: { icon: InstagramFilled, color: '#e1306c', filled: true },
  x: { icon: Twitter, color: INK, filled: true },
}

const SOCIAL: Look = { icon: MessageSquareText, color: INK }
const ARTICLE: Look = { icon: FileText, color: ARTICLE_VIOLET }
const EMAIL: Look = { icon: Mail, color: EMAIL_BLUE }
const FOLLOW_UP: Look = { icon: CornerDownRight, color: FOLLOW_UP_TEAL }

const TILE = { sm: 'size-8 rounded-md', md: 'size-9 rounded-lg' } as const
const GLYPH = { sm: 15, md: 17 } as const
/** Filled brand marks read smaller than outlines at the same size. */
const FILLED_EXTRA = 3
/** How strongly the icon's colour tints its tile. */
const TINT = '10%'

function lookFor(kind: string, platform?: string): Look {
  if (kind.includes('article')) return ARTICLE
  if (kind.includes('social')) return (platform && PLATFORMS[platform]) || SOCIAL
  return kind === 'send_follow_up' ? FOLLOW_UP : EMAIL
}

/**
 * The tile that says what a draft is at a glance: the platform's own mark for a
 * social post, an envelope for an email, a page for an article.
 */
export function DraftIcon({ kind, platform, size = 'sm' }: DraftIconProps): JSX.Element {
  const { icon: Icon, color, filled } = lookFor(kind, platform)
  return (
    <span
      className={`grid shrink-0 place-items-center border ${TILE[size]}`}
      style={{
        color,
        backgroundColor: `color-mix(in srgb, ${color} ${TINT}, var(--cat-card))`,
        borderColor: `color-mix(in srgb, ${color} 18%, var(--cat-border))`,
      }}
    >
      <Icon
        size={GLYPH[size] + (filled ? FILLED_EXTRA : 0)}
        strokeWidth={filled ? undefined : 1.9}
        aria-hidden="true"
      />
    </span>
  )
}
