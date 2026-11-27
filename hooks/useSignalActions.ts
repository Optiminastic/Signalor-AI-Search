import { SAMPLE_ACTIONS } from '@/features/catalyst/signals/signals-sample'
import type { SignalAction } from '@/features/catalyst/signals/signals-types'

export interface SignalActions {
  actions: SignalAction[]
  /** True while the screens run on sample data. */
  isSample: boolean
}

/**
 * The actions the Outcomes tab shows. Sample data until the action-ledger API exists
 * (Signals epic, Feature 2); every Outcomes screen reads through here, so swapping in
 * the API later leaves the components unchanged.
 */
export function useSignalActions(): SignalActions {
  return { actions: SAMPLE_ACTIONS, isSample: true }
}
