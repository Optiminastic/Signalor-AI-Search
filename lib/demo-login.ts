/**
 * An optional demo sign-in: one account whose emailed code is always the same, so a
 * demo or a store reviewer can log in without an inbox.
 *
 * Off by default. It turns on only when DEMO_LOGIN_EMAIL and DEMO_LOGIN_CODE are both
 * set in the environment, and it affects that one email. Anyone who knows the code can
 * sign in as that account, so give the account no real customer data.
 */
const CODE = /^\d{6}$/

export interface DemoLoginConfig {
  email: string
  code: string
}

export function parseDemoLogin(
  email: string | undefined,
  code: string | undefined,
): DemoLoginConfig | null {
  const cleanEmail = (email ?? '').trim().toLowerCase()
  const cleanCode = (code ?? '').trim()
  if (!cleanEmail || !CODE.test(cleanCode)) return null
  return { email: cleanEmail, code: cleanCode }
}

/** The demo config from the environment, or null when demo sign-in is off. */
export function demoLogin(source: {
  DEMO_LOGIN_EMAIL?: string
  DEMO_LOGIN_CODE?: string
}): DemoLoginConfig | null {
  return parseDemoLogin(source.DEMO_LOGIN_EMAIL, source.DEMO_LOGIN_CODE)
}

export function isDemoEmail(email: string, config: DemoLoginConfig | null): boolean {
  return config !== null && email.trim().toLowerCase() === config.email
}

/** The fixed code for the demo email; undefined means "use the normal random code". */
export function demoOtp(email: string, config: DemoLoginConfig | null): string | undefined {
  return config !== null && isDemoEmail(email, config) ? config.code : undefined
}
