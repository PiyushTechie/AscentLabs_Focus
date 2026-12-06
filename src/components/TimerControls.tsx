import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { SessionMode } from '@/types/pomodoro'

interface TimerControlsProps {
  mode: SessionMode
  isRunning: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onSkip: () => void
}

export function TimerControls({
  mode,
  isRunning,
  onStart,
  onPause,
  onReset,
  onSkip,
}: TimerControlsProps) {
  const nextLabel = mode === 'focus' ? 'Break' : 'Focus'

  return (
    <div className="flex items-center justify-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onReset}
        aria-label="Reset timer"
        title="Reset (R)"
      >
        <RotateCcw className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant={mode === 'focus' ? 'focus' : 'break'}
        size="lg"
        onClick={isRunning ? onPause : onStart}
        className="min-w-[144px]"
      >
        {isRunning ? (
          <>
            <Pause className="h-4 w-4 fill-current" />
            Pause
          </>
        ) : (
          <>
            <Play className="h-4 w-4 fill-current" />
            Start
          </>
        )}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onSkip}
        aria-label={`Switch to ${nextLabel}`}
        title={`Switch to ${nextLabel}`}
      >
        <SkipForward className="h-4 w-4" />
      </Button>
    </div>
  )
}
