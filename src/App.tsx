import { useEffect } from 'react'
import { Flame } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { SessionSettings } from '@/components/SessionSettings'
import { StatsPanel } from '@/components/StatsPanel'
import { TimerControls } from '@/components/TimerControls'
import { TimerDisplay } from '@/components/TimerDisplay'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { SegmentedTabs } from '@/components/ui/tabs'
import { usePomodoro } from '@/hooks/usePomodoro'
import type { AmbientSoundId, SessionMode } from '@/types/pomodoro'

const MODE_OPTIONS: { value: SessionMode; label: string }[] = [
  { value: 'focus', label: 'Focus' },
  { value: 'break', label: 'Break' },
]

const BACKGROUND_THEMES: Record<
  AmbientSoundId,
  { image?: string; gradient: string }
> = {
  forest: {
    image: '/images/forest.jpg',
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#134e4a_0%,#064e3b_45%,#022c22_100%)]',
  },
  'summer-night': {
    image: '/images/summer-night.jpg',
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#1e1b4b_0%,#0f172a_50%,#020617_100%)]',
  },
  beach: {
    image: '/images/beach.jpg',
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#0c4a6e_0%,#134e4a_50%,#0f172a_100%)]',
  },
  'summer-rain': {
    image: '/images/summer-rain.jpg',
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#1e293b_0%,#0f3d3e_50%,#09090b_100%)]',
  },
  'stove-fire': {
    image: '/images/stove-fire.jpg',
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#7c2d12_0%,#431407_50%,#1c1917_100%)]',
  },
  none: {
    gradient:
      'bg-[radial-gradient(ellipse_at_top,#1e293b_0%,#0f172a_50%,#09090b_100%)]',
  },
}

export function App() {
  const {
    mode,
    secondsLeft,
    progress,
    isRunning,
    settings,
    dailyStats,
    streakCount,
    start,
    pause,
    toggleRunning,
    reset,
    switchMode,
    updateDuration,
    toggleSound,
    toggleAutoStart,
    setAmbientSound,
    setAmbientVolume,
  } = usePomodoro()

  // Keyboard shortcuts: Space to start/pause, R to reset
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }

      if (event.code === 'Space') {
        event.preventDefault()
        toggleRunning()
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        reset()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggleRunning, reset])

  const activeTheme = BACKGROUND_THEMES[settings.ambientSound]

  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-950 text-white">
      {/* Base fallback gradient per soundscape */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-all duration-700 ${activeTheme.gradient}`}
      />

      {/* Lazy-loaded calm place background image (0 KB fetched until selected) */}
      <AnimatePresence mode="sync">
        {activeTheme.image && (
          <motion.img
            key={settings.ambientSound}
            src={activeTheme.image}
            alt=""
            aria-hidden="true"
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            className="pointer-events-none fixed inset-0 h-full w-full object-cover"
          />
        )}
      </AnimatePresence>

      {/* Soft atmospheric vignette + mode-responsive tint for crisp glass legibility */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-colors duration-700 ${
          mode === 'focus'
            ? 'bg-gradient-to-b from-black/45 via-black/35 to-black/60'
            : 'bg-gradient-to-b from-emerald-950/45 via-black/35 to-black/60'
        }`}
      />

      <main className="relative mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
        {/* Top bar */}
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-white/95 p-1 shadow-sm backdrop-blur-md">
              <img
                src="/logo.png"
                alt="Focus logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">
                Focus
              </h1>
              <p className="text-xs text-white/65">Pomodoro Study Timer</p>
            </div>
          </div>

          <Badge variant="streak">
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            {streakCount} {streakCount === 1 ? 'day' : 'days'} streak
          </Badge>
        </header>

        <div className="space-y-4">
          {/* Primary Timer Glass Card */}
          <Card>
            <CardContent className="flex flex-col items-center gap-5 p-6">
              <SegmentedTabs
                value={mode}
                onValueChange={switchMode}
                options={MODE_OPTIONS}
              />

              <TimerDisplay
                mode={mode}
                secondsLeft={secondsLeft}
                progress={progress}
                isRunning={isRunning}
              />

              <TimerControls
                mode={mode}
                isRunning={isRunning}
                onStart={start}
                onPause={pause}
                onReset={reset}
                onSkip={() => switchMode(mode === 'focus' ? 'break' : 'focus')}
              />
            </CardContent>
          </Card>

          {/* Daily Stats Bento Row */}
          <StatsPanel dailyStats={dailyStats} streakCount={streakCount} />

          {/* Configurable Settings */}
          <SessionSettings
            settings={settings}
            isAmbientPlaying={
              isRunning && mode === 'focus' && settings.ambientSound !== 'none'
            }
            onUpdateDuration={updateDuration}
            onToggleSound={toggleSound}
            onToggleAutoStart={toggleAutoStart}
            onSelectAmbientSound={setAmbientSound}
            onChangeAmbientVolume={setAmbientVolume}
          />
        </div>

        <footer className="mt-6 text-center text-[11px] text-white/55">
          Shortcuts:{' '}
          <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/85 backdrop-blur-sm">
            Space
          </kbd>{' '}
          start/pause ·{' '}
          <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/85 backdrop-blur-sm">
            R
          </kbd>{' '}
          reset
        </footer>
      </main>
    </div>
  )
}

export default App
