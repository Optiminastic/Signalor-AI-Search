'use client'

import { Popover } from 'radix-ui'
import { useRef, useState } from 'react'

import { PrimaryButton } from '@/features/catalyst/components/PrimaryButton'
import { NewPromptForm } from '@/features/catalyst/components/prompt-tracker/NewPromptForm'
import { Plus, X } from '@/lib/icons'

const PANEL =
  'cat-rise z-[70] w-[min(340px,calc(100vw-32px))] rounded-[14px] border border-[var(--cat-card-border)] bg-[var(--cat-card)] p-3.5 shadow-[0_18px_44px_-10px_rgba(16,24,40,.22)] focus:outline-none'
const CLOSE =
  'grid size-6 place-items-center rounded-md text-[var(--cat-ink-3)] transition-colors hover:bg-[var(--cat-hover)] hover:text-[var(--cat-ink)]'

function PanelHeader(): JSX.Element {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-[14px] font-semibold text-[var(--cat-ink)]">New prompt</h2>
      <Popover.Close aria-label="Close" className={CLOSE}>
        <X size={16} aria-hidden />
      </Popover.Close>
    </div>
  )
}

interface NewPromptPopoverProps {
  isAdding: boolean
  /** Saves the prompt; `onAdded` runs only once it is saved. */
  onAdd: (text: string, onAdded: () => void) => void
}

/** "New prompt" button with its small popup underneath. The text survives a failed save. */
export function NewPromptPopover({ isAdding, onAdd }: NewPromptPopoverProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const fieldRef = useRef<HTMLTextAreaElement>(null)

  const discard = (): void => {
    setOpen(false)
    setText('')
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <PrimaryButton icon={Plus}>New prompt</PrimaryButton>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          aria-label="New prompt"
          className={PANEL}
          onOpenAutoFocus={event => {
            event.preventDefault()
            fieldRef.current?.focus()
          }}
        >
          <PanelHeader />
          <NewPromptForm
            fieldRef={fieldRef}
            text={text}
            isAdding={isAdding}
            onChange={setText}
            onSubmit={value => onAdd(value, discard)}
            onCancel={discard}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
