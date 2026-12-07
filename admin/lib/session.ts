import 'server-only'

import { cookies } from 'next/headers'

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
    // Host-only (no Domain), so it is sent to admin.signalor.ai and never to signalor.ai.
    path: '/',
    maxAge: maxAgeSeconds,
  })
}

export async function clearSessionToken(): Promise<void> {
  const store = await cookies()
  store.delete(COOKIE)
}
