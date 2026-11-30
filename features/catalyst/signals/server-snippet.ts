/**
 * The code a Next.js store adds to its order-success page so orders are reported from
 * its server (verified) - Signals epic Feature 6b. Pure: builds text only.
 */

export const SERVER_TOKEN_ENV = 'SIGNALOR_SERVER_TOKEN'

/** A server-component helper that reports one confirmed order. The token stays in an env var. */
export function orderSnippet(collectUrl: string): string {
  return [
    '// In your order-success page (a server component), once the order is confirmed:',
    "import { headers } from 'next/headers'",
    '',
    'export async function reportOrder(order: { id: string; total: number; currency: string }) {',
    '  const h = await headers()',
    `  await fetch('${collectUrl}', {`,
    "    method: 'POST',",
    '    headers: {',
    `      authorization: \`Bearer \${process.env.${SERVER_TOKEN_ENV}}\`,`,
    "      'content-type': 'application/json',",
    '    },',
    '    body: JSON.stringify({',
    '      events: [{',
    "        type: 'order',",
    '        order_id: order.id,',
    '        value: order.total,',
    '        currency: order.currency,',
    "        ip: (h.get('x-forwarded-for') ?? '').split(',')[0].trim(),",
    "        ua: h.get('user-agent') ?? '',",
    '      }],',
    '    }),',
    '  }).catch(() => undefined)',
    '}',
  ].join('\n')
}

/** "abc…xyz": enough to recognise the token, never the whole secret on screen. */
export function maskSecret(secret: string): string {
  return secret.length <= 10
    ? '•'.repeat(secret.length)
    : `${secret.slice(0, 4)}…${secret.slice(-4)}`
}
