interface AddOrEditProps {
  onClick: () => void
  disabled: boolean
}

/** The quiet second action under the red button. */
export function AddOrEdit({ onClick, disabled }: AddOrEditProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="text-primary-ink -mb-2 h-11 w-full text-[15px] font-semibold disabled:opacity-50"
    >
      Add or edit
    </button>
  )
}
