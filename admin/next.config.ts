import type { NextConfig } from 'next'

// Served on its own subdomain, admin.signalor.ai, at the root path.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The floating dev badge sits on top of the sidebar footer (sign-out).
  devIndicators: false,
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
