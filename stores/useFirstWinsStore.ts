import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Brands whose AI crawlability check the user has opened.
 *
 * The check itself is computed on the server, so nothing records that someone
 * looked at it. First 3 Wins counts opening it as the win, which is a per-device
 * fact, so it is persisted locally rather than sent anywhere.
 */
interface FirstWinsState {
  botCheckedSlugs: string[]
  markBotChecked: (slug: string) => void
}

export const useFirstWinsStore = create<FirstWinsState>()(
  persist(
    set => ({
      botCheckedSlugs: [],
      markBotChecked: slug =>
        set(state =>
          state.botCheckedSlugs.includes(slug)
            ? state
            : { botCheckedSlugs: [...state.botCheckedSlugs, slug] },
        ),
    }),
    { name: 'signalor.first-wins' },
  ),
)
