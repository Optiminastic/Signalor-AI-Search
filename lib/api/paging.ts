/** Page sizes the staff lists offer (the backend accepts only these). */
export const PAGE_SIZES = [25, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

/** One page of a server-paged list. */
export interface Paging {
  page: number
  pageSize: PageSize
}
