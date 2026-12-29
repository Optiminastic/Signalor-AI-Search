interface PromptEditorProps {
  index: number
  text: string
  onChange: (text: string) => void
  onSave: () => void
  onCancel: () => void
}

/** A prompt being written or edited: Enter saves, Escape cancels. */
export function PromptEditor(props: PromptEditorProps): JSX.Element {
  const { index, text, onChange, onSave, onCancel } = props
  return (
    <div className="flex items-start gap-2 px-3 py-2">
      <textarea
        value={text}
        rows={2}
        autoFocus
        aria-label={`Edit prompt ${index + 1}`}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            onSave()
          }
          if (e.key === 'Escape') onCancel()
        }}
        className="text-foreground focus:border-primary focus:ring-ring/50 field-sizing-content min-h-8 flex-1 resize-none rounded-md border border-neutral-200 bg-white px-2 py-1.5 text-[13px] leading-5 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white"
      />
      <button
        type="button"
        onClick={onSave}
        className="text-foreground px-2 py-1.5 text-xs font-medium hover:underline"
      >
        Save
      </button>
    </div>
  )
}
