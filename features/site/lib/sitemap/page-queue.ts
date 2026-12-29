const depth = (url: string): number => new URL(url).pathname.split('/').filter(Boolean).length

/**
 * Pages waiting to be opened, nearest the homepage first. When a site has more pages than
 * we check, `/refund-policy` then gets its place before the 400th forum thread.
 */
export class PageQueue {
  private readonly levels: string[][] = []
  private waiting = 0

  get size(): number {
    return this.waiting
  }

  add(url: string): void {
    ;(this.levels[depth(url)] ??= []).push(url)
    this.waiting += 1
  }

  next(): string | undefined {
    const url = this.levels.find(level => level?.length)?.shift()
    if (url) this.waiting -= 1
    return url
  }
}
