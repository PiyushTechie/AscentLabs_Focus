import {
  Bell,
  BellOff,
  CloudRain,
  Flame,
  Headphones,
  Minus,
  MoonStar,
  Plus,
  SlidersHorizontal,
  Trees,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import { motion, type TargetAndTransition, type Transition } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { AnimatedCounter } from '@/components/ui/animated-counter'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SliderNumberFlow } from '@/components/ui/slider-number-flow'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { AmbientSoundId, SessionMode, TimerSettings } from '@/types/pomodoro'
import { AMBIENT_SOUND_OPTIONS } from '@/utils/ambientSound'
import { playCompletionChime } from '@/utils/sound'

interface SessionSettingsProps {
  settings: TimerSettings
  isAmbientPlaying: boolean
  onUpdateDuration: (mode: SessionMode, minutes: number) => void
  onToggleSound: (enabled: boolean) => void
  onToggleAutoStart: (enabled: boolean) => void
  onSelectAmbientSound: (sound: AmbientSoundId) => void
  onChangeAmbientVolume: (volume: number) => void
}

const SOUND_ICONS: Record<AmbientSoundId, typeof Trees> = {
  forest: Trees,
  'summer-night': MoonStar,
  beach: Waves,
  'summer-rain': CloudRain,
  'stove-fire': Flame,
  none: VolumeX,
}

const SOUND_ICON_ANIMATIONS: Record<
  AmbientSoundId,
  { animate: TargetAndTransition; transition: Transition }
> = {
  forest: {
    animate: { rotate: [-4, 4, -4], scale: [1.05, 1.1, 1.05] },
    transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
  },
  'summer-night': {
    animate: { y: [0, -2, 0], rotate: [-3, 3, -3], scale: 1.08 },
    transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
  },
  beach: {
    animate: { x: [-2, 2, -2], y: [0, -1.5, 0], scale: 1.08 },
    transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
  },
  'summer-rain': {
    animate: { y: [0, 2, 0], scale: [1.04, 1.1, 1.04] },
    transition: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
  },
  'stove-fire': {
    animate: {
      scaleY: [1, 1.16, 0.96, 1.12, 1],
      scaleX: [1, 0.94, 1.05, 0.96, 1],
    },
    transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' },
  },
  none: {
    animate: { rotate: [0, -8, 8, 0], scale: 1.05 },
    transition: { duration: 0.4, ease: 'easeOut' },
  },
}

interface DurationStepperProps {
  id: string
  label: string
  value: number
  max: number
  onChange: (minutes: number) => void
}

function DurationStepper({
  id,
  label,
  value,
  max,
  onChange,
}: DurationStepperProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 backdrop-blur-md">
      <label htmlFor={id} className="text-xs font-medium text-white/90">
        {label}
      </label>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded-lg"
          onClick={() => onChange(value - 1)}
          aria-label={`Decrease ${label}`}
          disabled={value <= 1}
        >
          <Minus className="h-3 w-3" />
        </Button>

        <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/20 px-2.5 py-0.5 backdrop-blur-sm">
          <AnimatedCounter value={value} height={22} />
          <span className="text-xs text-white/55">min</span>
          <input
            id={id}
            type="number"
            min={1}
            max={max}
            value={value}
            onChange={(e) => {
              const parsed = Number.parseInt(e.target.value, 10)
              if (!Number.isNaN(parsed)) {
                onChange(parsed)
              }
            }}
            className="sr-only"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-7 w-7 rounded-lg"
          onClick={() => onChange(value + 1)}
          aria-label={`Increase ${label}`}
          disabled={value >= max}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}

export function SessionSettings({
  settings,
  isAmbientPlaying,
  onUpdateDuration,
  onToggleSound,
  onToggleAutoStart,
  onSelectAmbientSound,
  onChangeAmbientVolume,
}: SessionSettingsProps) {
  const applyPreset = (focus: number, brk: number) => {
    onUpdateDuration('focus', focus)
    onUpdateDuration('break', brk)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-white/70" />
          Session Settings
        </CardTitle>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyPreset(25, 5)}
            className="cursor-pointer rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            25 / 5
          </button>
          <button
            type="button"
            onClick={() => applyPreset(50, 10)}
            className="cursor-pointer rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            50 / 10
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-2.5">
        <DurationStepper
          id="focus-minutes-input"
          label="Focus length"
          value={settings.focusMinutes}
          max={60}
          onChange={(m) => onUpdateDuration('focus', m)}
        />

        <DurationStepper
          id="break-minutes-input"
          label="Break length"
          value={settings.breakMinutes}
          max={30}
          onChange={(m) => onUpdateDuration('break', m)}
        />

        <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2">
            {settings.soundEnabled ? (
              <Bell className="h-3.5 w-3.5 text-white/80" />
            ) : (
              <BellOff className="h-3.5 w-3.5 text-white/40" />
            )}
            <span className="text-xs font-medium text-white/90">
              End-of-session chime
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-white/75"
              onClick={playCompletionChime}
              title="Preview chime"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Test
            </Button>
            <Switch
              checked={settings.soundEnabled}
              onCheckedChange={onToggleSound}
              aria-label="Toggle end-of-session sound"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/8 px-3.5 py-2.5 backdrop-blur-md">
          <span className="text-xs font-medium text-white/90">
            Auto-start next session
          </span>
          <Switch
            checked={settings.autoStartNext}
            onCheckedChange={onToggleAutoStart}
            aria-label="Toggle auto-start next session"
          />
        </div>

        {/* Redmi-style Focus Ambience Selector */}
        <div className="space-y-2.5 rounded-xl border border-white/15 bg-white/8 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Headphones className="h-3.5 w-3.5 text-white/80" />
              <span className="text-xs font-medium text-white/90">
                Focus ambience
              </span>
            </div>
            <span className="text-[11px] font-medium text-white/55">
              {settings.ambientSound === 'none'
                ? 'Off'
                : isAmbientPlaying
                  ? 'Playing'
                  : 'Plays during focus'}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Focus ambient sound"
            className="grid grid-cols-3 gap-1.5"
          >
            {AMBIENT_SOUND_OPTIONS.map((option) => {
              const Icon = SOUND_ICONS[option.id]
              const selected = settings.ambientSound === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onSelectAmbientSound(option.id)}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium transition-all duration-150',
                    selected
                      ? 'border-white/40 bg-white/25 text-white shadow-sm ring-1 ring-white/20'
                      : 'border-white/10 bg-black/20 text-white/65 hover:border-white/25 hover:bg-white/15 hover:text-white'
                  )}
                >
                  <motion.span
                    className="inline-flex items-center justify-center"
                    initial={false}
                    animate={
                      selected
                        ? SOUND_ICON_ANIMATIONS[option.id].animate
                        : { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1 }
                    }
                    transition={
                      selected
                        ? SOUND_ICON_ANIMATIONS[option.id].transition
                        : { duration: 0.2 }
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </motion.span>
                  <span className="truncate">{option.label}</span>
                </button>
              )
            })}
          </div>

          {settings.ambientSound !== 'none' && (
            <div className="flex items-center gap-3 pt-2">
              <Volume2 className="h-3.5 w-3.5 shrink-0 text-white/55" />
              <SliderNumberFlow
                min={0}
                max={100}
                step={1}
                value={[Math.round(settings.ambientVolume * 100)]}
                onValueChange={([val]) => {
                  if (typeof val === 'number') {
                    onChangeAmbientVolume(val / 100)
                  }
                }}
                aria-label="Ambient sound volume"
              />
              <span className="w-10 text-right font-mono text-[11px] text-white/75 tabular-nums">
                <NumberFlow
                  value={Math.round(settings.ambientVolume * 100)}
                  suffix="%"
                />
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
