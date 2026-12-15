import type { ActivityEvent, ActivityKind } from '@/lib/api/platformActivity'

/** Dot colour per kind: green done, red failed, amber running, violet new brand, blue sign-up. */
export const KIND_COLOR: Record<ActivityKind, string> = {
  signup: '#3b82f6',
  brand: '#7a5af8',
  analysis_running: '#e0a100',
  analysis_done: '#2f9e5b',
  analysis_failed: '#d64545',
}

const KIND_TEXT: Record<ActivityKind, [string, string]> = {
  signup: ['New customer signed up', ''],
  brand: ['New brand ', ' onboarded'],
  analysis_running: ['', ' analysis running'],
  analysis_done: ['', ' analysis finished'],
  analysis_failed: ['', ' analysis failed'],
}

/** The sentence around the brand name: `[before, after]`; sign-ups have no brand. */
export function eventText(event: ActivityEvent): { before: string; brand: string; after: string } {
  const [before, after] = KIND_TEXT[event.kind]
  return { before, brand: event.kind === 'signup' ? '' : (event.brand?.name ?? 'A brand'), after }
}

/** "just now", "14 min ago", "3 h ago", "2 d ago". */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const then = Date.parse(iso)
  if (Number.isNaN(then)) return ''
  const mins = Math.floor((now - then) / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`
}

/** Shortened owner email for the narrow sidebar: "tech9@…". */
export function shortEmail(email: string): string {
  const at = email.indexOf('@')
  return at > 0 ? `${email.slice(0, at)}@…` : email
}
