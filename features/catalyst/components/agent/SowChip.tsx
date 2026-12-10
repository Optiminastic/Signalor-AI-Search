import { Chip } from '@/components/base/badges/chip'

/** Marks work that belongs to a deliverable on the brand's Plan (its scope of work). */
export function SowChip(): JSX.Element {
  return (
    <Chip variant="caption" color="blue" title="Part of a deliverable on your Plan (scope of work)">
      SOW
    </Chip>
  )
}
