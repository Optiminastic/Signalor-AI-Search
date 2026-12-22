'use client'

import { useHomeTheme } from '@/features/site/components/home/home-theme'
import { Moon, Sun } from '@/features/site/components/icons'

/** Light / dark switch for the home page. */
export function ThemeToggle(): JSX.Element {
  const { dark, toggle } = useHomeTheme()
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="text-muted-foreground hover:text-foreground hover:bg-muted inline-flex size-9 items-center justify-center rounded-md transition-colors"
    >
      {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  )
}
