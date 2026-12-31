'use client'

import { AnimatePresence, motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import type { ReactNode } from 'react'

import { ChevronLeft } from '@/lib/icons'
import { cn } from '@/lib/utils'

/** 16px text, or iPhones zoom the page in when a field is tapped; and rows tall enough to tap. */
const PHONE_FIELDS =
  '[&_input]:h-11 [&_input]:text-base [&_textarea]:text-base [&_label]:text-sm [&_[role=combobox]]:h-11 [&_[role=combobox]]:text-base ' +
  '[&_button[aria-label^=Edit]]:grid [&_button[aria-label^=Edit]]:size-10 [&_button[aria-label^=Edit]]:place-items-center ' +
  '[&_button[aria-label^=Remove]]:grid [&_button[aria-label^=Remove]]:size-10 [&_button[aria-label^=Remove]]:place-items-center'

const HEADER_ACTION =
  'text-primary-ink -mt-2 -mr-2 h-11 shrink-0 px-2 text-[16px] font-semibold disabled:opacity-40'

interface BottomSheetProps {
  open: boolean
  title: string
  description?: string
  /** Shows a back arrow, for a panel opened inside the panel. */
  onBack?: () => void
  /** Turns Done into Save, which keeps the panel open. */
  onSave?: () => void
  canSave?: boolean
  /** Always full height, so it doesn't jump when its content changes. */
  tall?: boolean
  onClose: () => void
  children: ReactNode
}

/** A panel that rises from the bottom of the phone to change something, then closes with Done. */
export function BottomSheet(props: BottomSheetProps): JSX.Element {
  const { open, title, description, onBack, onSave, canSave, tall, onClose, children } = props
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
            <Dialog.Content
              asChild
              {...(!description && { 'aria-describedby': undefined })}
              forceMount
              // Opening must not bring up the keyboard over the list.
              onOpenAutoFocus={e => e.preventDefault()}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'fixed inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-[26px] bg-[#fcfcfb] font-sans outline-none',
                  tall && 'h-[88dvh]',
                )}
              >
                <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
                  {onBack && (
                    <button
                      type="button"
                      onClick={onBack}
                      aria-label="Back"
                      className="text-foreground -my-2 -mr-4 -ml-3 grid size-11 shrink-0 place-items-center"
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-foreground truncate text-[19px] font-semibold tracking-tight">
                      {title}
                    </Dialog.Title>
                    {description && (
                      <Dialog.Description className="mt-1 text-[14px] text-neutral-500">
                        {description}
                      </Dialog.Description>
                    )}
                  </div>
                  {onSave ? (
                    <button
                      type="button"
                      onClick={onSave}
                      disabled={!canSave}
                      className={HEADER_ACTION}
                    >
                      Save
                    </button>
                  ) : (
                    <Dialog.Close className={HEADER_ACTION}>Done</Dialog.Close>
                  )}
                </div>
                <div
                  className={`relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[max(1.5rem,env(safe-area-inset-bottom))] ${PHONE_FIELDS}`}
                >
                  {children}
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
