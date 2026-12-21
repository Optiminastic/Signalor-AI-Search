interface GetMuteButtonProps {
  muted: boolean
  onToggle: () => void
}

const SPEAKER_PATH = 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z'
const SOUND_WAVES_PATH = 'M15 9.2a4 4 0 0 1 0 5.6M17.2 6.8a7.5 7.5 0 0 1 0 10.4'
const MUTE_CROSS_PATH = 'M15.5 9.5l5 5M20.5 9.5l-5 5'

export function GetMuteButton({ muted, onToggle }: GetMuteButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
      className="bg-background/90 text-foreground ring-border hover:bg-background focus-visible:outline-foreground absolute right-14 bottom-3 inline-flex size-9 items-center justify-center rounded-full ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
        <path d={SPEAKER_PATH} fill="currentColor" />
        <path
          d={muted ? MUTE_CROSS_PATH : SOUND_WAVES_PATH}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  )
}
