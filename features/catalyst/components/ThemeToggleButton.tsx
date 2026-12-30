'use client'

import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'
import { ThemeSwitch } from '@/features/catalyst/components/ThemeSwitch'

/**
 * The dashboard's sun|moon switch. It drives `useCatalystTheme` (the `.dark` class +
 * `catalyst-theme` storage) rather than BoardUI's separate `boardui:theme` store, so it
 * actually flips the app.
 */
export function ThemeToggleButton(): JSX.Element {
  const { dark, toggle } = useCatalystTheme()
  return <ThemeSwitch dark={dark} toggle={toggle} />
}
