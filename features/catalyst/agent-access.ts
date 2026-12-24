/**
 * How the signed-in person reaches a brand's Agent:
 * - `owner`: the brand is theirs, so they can do everything;
 * - `admin`: an admin of the agency that owns it, who runs the Agent but cannot decide
 *   on drafts or connect tools (those stay with the owner);
 * - `viewer`: Signalor staff looking at a customer's account, read-only.
 */
export type AgentAccess = 'owner' | 'admin' | 'viewer'

export const OWNER_ONLY_NOTE =
  'Only the brand’s owner can approve, reject or edit drafts. You can read this one.'
export const VIEWER_NOTE = 'Read-only: you are viewing a customer’s account.'

const NOT_FOUND = 404

interface AccessProblem {
  /** The HTTP status the Agent API answered with, when it answered. */
  status: number | null
  /** The API's own message, used when nothing better is known. */
  message: string
  /** True while staff are viewing a customer's account. */
  viewing: boolean
}

/**
 * Why the Agent can't open for this brand, in words the person can act on. The API
 * answers "not found" for every brand outside the caller's reach, so the reason is
 * worked out here from what the dashboard already knows about them.
 */
export function agentUnavailableReason({ status, message, viewing }: AccessProblem): string {
  if (status !== NOT_FOUND) return message
  if (viewing) return 'This customer has not started the Agent yet, so there is nothing to show.'
  return 'The Agent for this brand is open to its owner and to admins of the agency that owns it. Ask the owner to make you an admin.'
}
