import 'server-only'

import { cookies } from 'next/headers'

import { BASE_PATH } from './basePath'

const COOKIE = 'signalor_admin_session'

export async function getSessionToken(): Promise<string | null> {
  const store = await cookies()
  return store.get(COOKIE)?.value ?? null
}

export async function setSessionToken(token: string, maxAgeSeconds: number): Promise<void> {
  const store = await cookies()
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    // Scoped to /admin so the cookie is never sent to the customer site.
    path: BASE_PATH,
    maxAge: maxAgeSeconds,
  })
}

export async function clearSessionToken(): Promise<void> {
  const store = await cookies()
  store.delete({ name: COOKIE, path: BASE_PATH })
}
