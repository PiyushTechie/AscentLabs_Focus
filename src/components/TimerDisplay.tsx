import { SlidingNumber } from '@/components/ui/sliding-number'
import type { SessionMode } from '@/types/pomodoro'
import { formatTime } from '@/utils/time'

interface TimerDisplayProps {
  mode: SessionMode
  secondsLeft: number
  progress: number
  isRunning: boolean
}

const RING_SIZE = 248
const STROKE_WIDTH = 8
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TimerDisplay({
  mode,
  secondsLeft,
  progress,
  isRunning,
}: TimerDisplayProps) {
  const formattedTime = formatTime(secondsLeft)
  const clampedProgress = Math.min(1, Math.max(0, progress))
  const strokeDashoffset = CIRCUMFERENCE * (1 - clampedProgress)

  const isFocus = mode === 'focus'

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative flex items-center justify-center">
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="focusRingGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <linearGradient
              id="breakRingGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#0d9488" />
            </linearGradient>
          </defs>

          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(255, 255, 255, 0.14)"
            strokeWidth={STROKE_WIDTH}
          />
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={
              isFocus ? 'url(#focusRingGradient)' : 'url(#breakRingGradient)'
            }
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-500 ease-out drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <div
            aria-hidden="true"
            className="flex items-center font-mono text-6xl font-bold tracking-tight text-white tabular-nums drop-shadow-sm"
          >
            <SlidingNumber
              value={Math.floor(Math.max(0, secondsLeft) / 60)}
              padStart
            />
            <span className="mx-0.5 -translate-y-0.5 text-white/80">:</span>
            <SlidingNumber
              value={Math.floor(Math.max(0, secondsLeft) % 60)}
              padStart
            />
          </div>
          <span data-testid="timer-countdown" className="sr-only">
            {formattedTime}
          </span>

          <span className="text-xs font-medium text-white/65">
            {isRunning
              ? isFocus
                ? 'Stay in flow'
                : 'Recharge your mind'
              : 'Ready when you are'}
          </span>
        </div>
      </div>
    </div>
  )
}
