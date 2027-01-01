/** The Fix tab's three groups: their words, their addresses and small text helpers. */
import type { FixGroup, FixGroupKey, FixList } from '@/lib/api/fixes'

export interface FixGroupText {
  key: FixGroupKey
  /** In the address: `?show=on-page`. */
  show: string
  label: string
  hint: string
  title: string
  empty: string
}

export const FIX_GROUP_TEXTS: FixGroupText[] = [
  {
    key: 'on_page',
    show: 'on-page',
    label: 'On-page',
    hint: 'Errors on your own pages',
    title: 'On-page fixes',
    empty: 'The latest check found no errors on your pages.',
  },
  {
    key: 'off_page',
    show: 'off-page',
    label: 'Off-page',
    hint: 'Sites AI used instead of you',
    title: 'Off-page fixes',
    empty: 'AI used no other sites in answers that left you out.',
  },
  {
    key: 'content',
    show: 'content',
    label: 'Content',
    hint: 'Titles, headings and text',
    title: 'Content fixes',
    empty: 'The latest check found nothing to add to your pages.',
  },
]

/** The group in the address; undefined when it opens one of the dashboard's tabs. */
export function fixGroupText(show: string | null): FixGroupText | undefined {
  return FIX_GROUP_TEXTS.find(g => g.show === show)
}

export function fixGroup(list: FixList | undefined, key: FixGroupKey): FixGroup | undefined {
  return list?.groups.find(g => g.key === key)
}

/** Everything to fix, over the three groups. */
export function fixTotal(list: FixList): number {
  return list.groups.reduce((sum, g) => sum + g.count, 0)
}

/** "9 things to fix", "1 thing to fix". */
export function thingsToFix(count: number): string {
  return `${count} ${count === 1 ? 'thing' : 'things'} to fix`
}

/** The part of an address that tells pages apart: "/blog/summer-care". */
export function pagePath(url: string): string {
  const [, host = url, path = ''] = /^https?:\/\/(?:www\.)?([^/?#]+)(.*)$/.exec(url) ?? []
  return path.replace(/\/$/, '') || host
}
