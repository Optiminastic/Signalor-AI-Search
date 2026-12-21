interface GetPlaybackButtonProps {
  playing: boolean
  onToggle: () => void
}

const PAUSE_ICON_PATH = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'
const PLAY_ICON_PATH = 'M8 5.5v13l11-6.5z'

export function GetPlaybackButton({ playing, onToggle }: GetPlaybackButtonProps): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Pause video' : 'Play video'}
      className="bg-background/90 text-foreground ring-border hover:bg-background focus-visible:outline-foreground absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
        <path d={playing ? PAUSE_ICON_PATH : PLAY_ICON_PATH} />
      </svg>
    </button>
  )
}
