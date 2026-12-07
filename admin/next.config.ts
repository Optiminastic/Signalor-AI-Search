import type { NextConfig } from 'next'

// Origins allowed to post forms (server actions) when the console is reached
// through signalor.ai's /admin rewrite, where the browser's Origin is the main
// site rather than the console's own host. Comma-separated hosts.
const allowedOrigins = (process.env.ADMIN_ALLOWED_ORIGINS ?? 'signalor.ai,localhost:3000,localhost:3001')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const nextConfig: NextConfig = {
  // Served at signalor.ai/admin (see lib/basePath.ts).
  basePath: '/admin',
  poweredByHeader: false,
  // The floating dev badge sits on top of the sidebar footer (sign-out).
  devIndicators: false,
  experimental: {
    serverActions: { allowedOrigins },
  },
  // Opening the console's own host without /admin (e.g. localhost:3002) goes to the console.
  async redirects() {
    return [{ source: '/', destination: '/admin', basePath: false, permanent: false }]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Internal tool: never indexed, never framed.
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
        ],
      },
    ]
  },
}

export default nextConfig
