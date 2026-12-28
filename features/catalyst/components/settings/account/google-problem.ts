/** Why Google wasn't connected, from the code the sign-in service sends back. '' when it was. */
export function googleProblem(code: string | null): string {
  if (!code) return ''
  if (code.startsWith('email_doesn')) return 'Choose the Google account with this same email.'
  if (code === 'account_already_linked_to_different_user') {
    return 'This Google account belongs to another Signalor account.'
  }
  if (code === 'access_denied') return 'Google was not connected.'
  return 'Google could not be connected. Try again.'
}
