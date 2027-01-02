/**
 * For the lookups the dashboard guard waits on (brands, their runs, staff access).
 *
 * The guard hides the page while one of them loads, and the page itself reads them too. By
 * default a failed lookup is asked again by whatever mounts next, so one failure became a loop:
 * page shown, asked again, page hidden, failed, page shown... until the server blocked the user.
 */
export const GUARD_QUERY = { retryOnMount: false } as const
