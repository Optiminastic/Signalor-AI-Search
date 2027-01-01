/** What is wrong with a page, as an icon and a few words, by the kind of problem found. */
import {
  IconArrowRampRight,
  IconClock,
  IconCode,
  IconCopy,
  IconEyeOff,
  IconFileAlert,
  IconHeading,
  IconLinkOff,
  IconMapOff,
  IconPhotoOff,
  IconRobotOff,
  IconServerOff,
  IconShieldX,
  IconTextPlus,
  IconTypography,
  IconUnlink,
  IconUserQuestion,
  type TablerIcon,
} from '@tabler/icons-react'

export interface FixKind {
  icon: TablerIcon
  /** Empty when the title above the pages already says it all. */
  reason: string
}

const kind = (icon: TablerIcon, reason: string): FixKind => ({ icon, reason })

const KINDS: Record<string, FixKind> = {
  // Pages that don't open
  http4xx: kind(IconUnlink, 'Page not found'),
  http5xx: kind(IconServerOff, 'Server error'),
  fetch_failed: kind(IconServerOff, 'Could not be opened'),
  redirect_loop: kind(IconArrowRampRight, 'Never reaches a page'),
  redirect_chain: kind(IconArrowRampRight, 'Too many redirects'),
  sitemap_non200: kind(IconMapOff, 'In your page list, but broken'),
  canonical_to_non200: kind(IconUnlink, 'Main address is broken'),
  // Links
  links_to_broken: kind(IconLinkOff, 'Has a broken link'),
  external_links_broken: kind(IconLinkOff, 'Has a broken link to another site'),
  links_to_redirect: kind(IconArrowRampRight, 'Links to an old address'),
  orphan: kind(IconUnlink, 'No links to this page'),
  deep_page: kind(IconMapOff, 'Hard to reach'),
  nofollow_internal_links: kind(IconLinkOff, 'Links Google may not follow'),
  // Hidden from Google or AI
  noindex: kind(IconEyeOff, 'Hidden from search'),
  sitemap_noindex: kind(IconEyeOff, 'Hidden from search'),
  blocked_by_robots: kind(IconRobotOff, 'Blocked for AI and Google'),
  robots_blocks_site: kind(IconRobotOff, 'Blocked for AI and Google'),
  ai_bots_not_allowed: kind(IconRobotOff, ''),
  robots_unreadable: kind(IconRobotOff, ''),
  noai_set: kind(IconRobotOff, 'Asks AI to stay away'),
  bot_blocked: kind(IconRobotOff, 'Turns bots away'),
  not_in_sitemap: kind(IconMapOff, 'Not in your page list'),
  sitemap_missing: kind(IconMapOff, ''),
  canonical_missing: kind(IconFileAlert, 'No main address set'),
  // Titles, summaries and headings
  title_missing: kind(IconTypography, 'No title'),
  title_too_long: kind(IconTypography, 'Title too long'),
  title_too_short: kind(IconTypography, 'Title too short'),
  title_duplicate: kind(IconCopy, 'Same title as another page'),
  description_missing: kind(IconTextPlus, 'No summary'),
  description_too_long: kind(IconTextPlus, 'Summary too long'),
  description_too_short: kind(IconTextPlus, 'Summary too short'),
  description_duplicate: kind(IconCopy, 'Same summary as another page'),
  h1_missing: kind(IconHeading, 'No main heading'),
  h1_multiple: kind(IconHeading, 'More than one main heading'),
  h1_duplicate: kind(IconCopy, 'Same heading as another page'),
  subheadings_missing: kind(IconHeading, 'No sub-headings'),
  heading_order: kind(IconHeading, 'Headings skip levels'),
  // Text and pictures
  thin_content: kind(IconTextPlus, 'Very little text'),
  content_duplicate: kind(IconCopy, 'Repeats another page'),
  images_missing_alt: kind(IconPhotoOff, 'Image without a description'),
  broken_image: kind(IconPhotoOff, 'Image does not load'),
  images_not_optimised: kind(IconPhotoOff, 'Images too big'),
  author_missing: kind(IconUserQuestion, 'No author shown'),
  // Speed and safety
  slow_response: kind(IconClock, 'Slow to respond'),
  slow_page_load: kind(IconClock, 'Loads slowly'),
  heavy_page: kind(IconClock, 'Too heavy'),
  heavy_scripts: kind(IconClock, 'Too much code'),
  not_https: kind(IconShieldX, 'Not secure'),
  mixed_content: kind(IconShieldX, 'Loads insecure files'),
  security_headers: kind(IconShieldX, 'Security settings missing'),
  // Details for machines
  no_structured_data: kind(IconCode, 'No business details'),
  jsonld_invalid: kind(IconCode, 'Broken business details'),
  html_errors: kind(IconCode, 'Coding errors'),
}

const OTHER: FixKind = kind(IconFileAlert, '')

/** The icon and the words for a kind of problem; a plain page icon for one we don't know. */
export function fixKind(code: string): FixKind {
  return KINDS[code] ?? OTHER
}
