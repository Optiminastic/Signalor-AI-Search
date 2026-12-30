import { InlineDiff, type DiffPart } from '@/components/affect-ui/inline-diff'

const DRAFT: readonly DiffPart[] = [
  'Northwind is a CRM for ',
  { del: 'growing teams', ins: 'startups of 5 to 50 people' },
  '. Plans start at ',
  { del: 'an affordable price', ins: '$29 a seat each month' },
  ', and ',
  { del: 'you can try it first', ins: 'the first 14 days are free' },
  '.',
]

/** The exact words the Agent wants to change on a page, ready to approve or turn down. */
export function ApprovePicture(): JSX.Element {
  return (
    <InlineDiff
      label="Suggested by the Agent · Pricing page, first answer"
      parts={DRAFT}
      acceptLabel="Approve all"
      acceptedNote="Approved, publishing to WordPress"
      rejectedNote="Turned down, nothing was changed"
    />
  )
}
