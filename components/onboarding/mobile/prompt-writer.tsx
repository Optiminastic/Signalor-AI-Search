import { useEffect, useRef } from 'react'

interface PromptWriterProps {
  label: string
  text: string
  onChange: (text: string) => void
  onSave: () => void
  onCancel: () => void
}

/** One prompt being written, across the whole width, with its buttons underneath. */
export function PromptWriter(props: PromptWriterProps): JSX.Element {
  const { label, text, onChange, onSave, onCancel } = props
  const root = useRef<HTMLDivElement>(null)
  // Brings the buttons into view too, not only the box.
  useEffect(() => {
    root.current?.scrollIntoView({ block: 'nearest' })
  }, [])
  return (
    <div ref={root} className="py-3">
      <textarea
        value={text}
        rows={3}
        // Opened by the owner's own tap, so the cursor belongs here.
        autoFocus
        aria-label={label}
        placeholder="What would a buyer ask AI?"
        onChange={e => onChange(e.target.value.replace(/\n/g, ' '))}
        onKeyDown={e => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          onSave()
        }}
        className="text-foreground focus:border-primary block field-sizing-content min-h-[84px] w-full resize-none rounded-[14px] border border-neutral-300 bg-white px-3.5 py-3 leading-snug outline-none"
      />
      <div className="mt-2.5 flex gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="text-foreground h-11 flex-1 rounded-xl bg-neutral-100 text-[15px] font-medium"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!text.trim()}
          className="bg-primary-strong h-11 flex-1 rounded-xl text-[15px] font-semibold text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  )
}
