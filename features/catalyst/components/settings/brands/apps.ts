const LOGOS: Record<string, string> = {
  google_analytics: '/logos/google-analytics.svg',
  google_search_console: '/logos/search-console.svg',
  shopify: '/logos/shopify.svg',
  wordpress: '/logos/wordpress.svg',
  webflow: '/logos/webflow.svg',
  nextjs: '/logos/nextjs.svg',
  framer: '/logos/framer.svg',
  slack: '/logos/slack.svg',
  gmail: '/logos/gmail.svg',
  hunter: '/logos/hunter.png',
  apollo: '/logos/apollo.png',
  buffer: '/logos/buffer.png',
  bing: '/logos/bing.svg',
}

/** The app's logo, or '' when we have none. */
export const appLogo = (provider: string): string => LOGOS[provider] ?? ''
