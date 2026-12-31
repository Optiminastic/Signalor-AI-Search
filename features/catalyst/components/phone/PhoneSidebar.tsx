'use client'

import { AnimatePresence, motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'

import { useCatalystTheme } from '@/features/catalyst/components/CatalystThemeProvider'
import { SidebarLogo } from '@/features/catalyst/components/SidebarLogo'
import { X } from '@/lib/icons'
import { cn } from '@/lib/utils'

interface PhoneSidebarProps {
  open: boolean
  title: string
  /** The side of the button that opens it. */
  side?: 'left' | 'right'
  onClose: () => void
  children: ReactNode
}

function Header({ title }: { title: string }): JSX.Element {
  return (
    <div className="flex items-center">
      <Dialog.Title className="sr-only">{title}</Dialog.Title>
      <SidebarLogo />
      <Dialog.Close
        aria-label="Close"
        className="-my-1 -mr-1.5 grid size-11 shrink-0 place-items-center text-[var(--cat-ink-3)]"
      >
        <X size={20} aria-hidden />
      </Dialog.Close>
    </div>
  )
}

/** The website's own mobile sidebar, sliding in over the page. It scrolls without a scrollbar. */
export function PhoneSidebar(props: PhoneSidebarProps): JSX.Element {
  const { open, title, side = 'right', onClose, children } = props
  const { dark } = useCatalystTheme()
  const away = side === 'right' ? '105%' : '-105%'
  return (
    <Dialog.Root open={open} onOpenChange={next => !next && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/35"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild aria-describedby={undefined} forceMount>
              <motion.div
                initial={{ x: away }}
                animate={{ x: 0 }}
                exit={{ x: away }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'fixed inset-y-2 z-50 flex w-[86vw] max-w-[310px] flex-col overflow-y-auto overscroll-contain rounded-2xl border border-[var(--cat-card-border)] bg-[var(--cat-canvas)] p-3 font-sans shadow-xl outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                  // The panel sits outside the dashboard's own dark wrapper.
                  dark && 'dark',
                  side === 'right' ? 'right-2' : 'left-2',
                )}
              >
                <Header title={title} />
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
