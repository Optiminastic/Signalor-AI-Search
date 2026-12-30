'use client'

import { createContext, useContext, type ReactNode } from 'react'

import { allowanceNote } from '@/features/catalyst/components/socials/community/allowance-note'
import { useCommunityReplies, type CommunityRepliesState } from '@/hooks/useCommunityReplies'
import type { CommunityPlatform } from '@/lib/api/agent-mode-community'

export interface RepliesContextValue extends CommunityRepliesState {
  /** The brand's display name, for the "Mention <brand>" choice. */
  brand: string
  platform: CommunityPlatform
  /** One line about the plan's monthly draft allowance, or null when the plan has none. */
  allowanceNote: string | null
}

const RepliesContext = createContext<RepliesContextValue | null>(null)

interface RepliesProviderProps {
  brand: string
  platform: CommunityPlatform
  children: ReactNode
}

/** Shares one platform's reply-actions state with every thread row under it. */
export function RepliesProvider({ brand, platform, children }: RepliesProviderProps): JSX.Element {
  const state = useCommunityReplies(platform)
  const note = allowanceNote(state.data?.monthlyAllowance)
  return (
    <RepliesContext.Provider value={{ ...state, brand, platform, allowanceNote: note }}>
      {children}
    </RepliesContext.Provider>
  )
}

/** The reply-actions state, or null outside a RepliesProvider. */
export function useReplies(): RepliesContextValue | null {
  return useContext(RepliesContext)
}
