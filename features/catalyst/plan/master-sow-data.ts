/**
 * The universal SEO, AEO & GEO Master SOW template: 30 brand-agnostic activities
 * (Plan > Master SOW Sheet). Placeholders like [Brand] and [Priority URLs] are filled
 * in by the agency for each client before the sheet is shared.
 */
import type { SowActivity } from '@/features/catalyst/plan/master-sow'
import { OFFSITE_ACTIVITIES } from '@/features/catalyst/plan/master-sow-offsite'
import { ONSITE_ACTIVITIES } from '@/features/catalyst/plan/master-sow-onsite'

export const MASTER_SOW: readonly SowActivity[] = [...ONSITE_ACTIVITIES, ...OFFSITE_ACTIVITIES]
