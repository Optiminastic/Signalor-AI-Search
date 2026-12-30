/** What an unpaid account may see of a dashboard section. Pure: no React. */
import { z } from 'zod'

export const accessStateSchema = z.enum(['visible', 'blurred', 'locked'])
export type AccessState = z.infer<typeof accessStateSchema>

/** Section name -> state, as the server sends it. A section it leaves out is visible. */
export type AccessMap = Record<string, AccessState>

/**
 * The state of one section. A missing map means the server is not hiding anything (a paid
 * account, or a server that does not send one yet), so the section is shown whole.
 */
export function accessState(map: AccessMap | undefined, section: string): AccessState {
  return map?.[section] ?? 'visible'
}
