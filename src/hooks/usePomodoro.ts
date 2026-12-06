import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  AmbientSoundId,
  DailyStats,
  SessionMode,
  StreakData,
  TimerSettings,
} from '@/types/pomodoro'
import { AmbientSoundEngine } from '@/utils/ambientSound'
import { playCompletionChime } from '@/utils/sound'
import {
  computeNextStreak,
  getEffectiveStreakCount,
  getLocalDateKey,
  getYesterdayDateKey,
} from '@/utils/time'

const STORAGE_KEYS = {
  settings: 'focus_timer_settings_v1',
  dailyStats: 'focus_timer_daily_stats_v1',
  streak: 'focus_timer_streak_v1',
} as const

const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  breakMinutes: 5,
  soundEnabled: true,
  autoStartNext: false,
  ambientSound: 'none',
  ambientVolume: 0.5,
}

export const MAX_FOCUS_MINUTES = 60
export const MAX_BREAK_MINUTES = 30

const VALID_AMBIENT_SOUNDS = new Set<AmbientSoundId>([
  'forest',
  'summer-night',
  'beach',
  'summer-rain',
  'stove-fire',
  'none',
])

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function clampDuration(mode: SessionMode, minutes: number): number {
  const max = mode === 'focus' ? MAX_FOCUS_MINUTES : MAX_BREAK_MINUTES
  if (!Number.isFinite(minutes)) {
    return mode === 'focus'
      ? DEFAULT_SETTINGS.focusMinutes
      : DEFAULT_SETTINGS.breakMinutes
  }
  return Math.min(max, Math.max(1, Math.round(minutes)))
}

function clampVolume(volume: number): number {
  if (!Number.isFinite(volume)) return DEFAULT_SETTINGS.ambientVolume
  return Math.min(1, Math.max(0, volume))
}

function readJsonRecord(key: string): Record<string, unknown> | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw || raw.length > 8192) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      parsed === null ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return null
    }
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

function readSettings(): TimerSettings {
  const raw = readJsonRecord(STORAGE_KEYS.settings)
  if (!raw) return DEFAULT_SETTINGS

  const ambientSound =
    typeof raw.ambientSound === 'string' &&
    VALID_AMBIENT_SOUNDS.has(raw.ambientSound as AmbientSoundId)
      ? (raw.ambientSound as AmbientSoundId)
      : DEFAULT_SETTINGS.ambientSound

  return {
    focusMinutes:
      typeof raw.focusMinutes === 'number'
        ? clampDuration('focus', raw.focusMinutes)
        : DEFAULT_SETTINGS.focusMinutes,
    breakMinutes:
      typeof raw.breakMinutes === 'number'
        ? clampDuration('break', raw.breakMinutes)
        : DEFAULT_SETTINGS.breakMinutes,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean'
        ? raw.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    autoStartNext:
      typeof raw.autoStartNext === 'boolean'
        ? raw.autoStartNext
        : DEFAULT_SETTINGS.autoStartNext,
    ambientSound,
    ambientVolume:
      typeof raw.ambientVolume === 'number'
        ? clampVolume(raw.ambientVolume)
        : DEFAULT_SETTINGS.ambientVolume,
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function loadTodayStats(): DailyStats {
  const today = getLocalDateKey()
  const raw = readJsonRecord(STORAGE_KEYS.dailyStats)
  if (!raw || typeof raw.date !== 'string' || raw.date !== today) {
    return { date: today, completedSessions: 0, totalFocusSeconds: 0 }
  }

  const completedSessions =
    typeof raw.completedSessions === 'number' &&
    Number.isFinite(raw.completedSessions)
      ? Math.max(0, Math.floor(raw.completedSessions))
      : 0

  const totalFocusSeconds =
    typeof raw.totalFocusSeconds === 'number' &&
    Number.isFinite(raw.totalFocusSeconds)
      ? Math.max(0, Math.floor(raw.totalFocusSeconds))
      : 0

  return { date: today, completedSessions, totalFocusSeconds }
}

function loadStreak(): StreakData {
  const raw = readJsonRecord(STORAGE_KEYS.streak)
  if (!raw) return { count: 0, lastActiveDate: null }

  const count =
    typeof raw.count === 'number' && Number.isFinite(raw.count)
      ? Math.max(0, Math.floor(raw.count))
      : 0

  const lastActiveDate =
    typeof raw.lastActiveDate === 'string' &&
    DATE_KEY_PATTERN.test(raw.lastActiveDate)
      ? raw.lastActiveDate
      : null

  return { count, lastActiveDate }
}

export function usePomodoro() {
  const [settings, setSettings] = useState<TimerSettings>(readSettings)
  const [mode, setMode] = useState<SessionMode>('focus')
  const [secondsLeft, setSecondsLeft] = useState<number>(
    () => readSettings().focusMinutes * 60
  )
  const secondsLeftRef = useRef(secondsLeft)
  const updateSecondsLeft = useCallback((next: number) => {
    secondsLeftRef.current = next
    setSecondsLeft(next)
  }, [])
  const [isRunning, setIsRunning] = useState(false)
  const [dailyStats, setDailyStats] = useState<DailyStats>(loadTodayStats)
  const [streakData, setStreakData] = useState<StreakData>(loadStreak)

  const totalSecondsForMode =
    (mode === 'focus' ? settings.focusMinutes : settings.breakMinutes) * 60

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings)
  }, [settings])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.dailyStats, dailyStats)
  }, [dailyStats])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.streak, streakData)
  }, [streakData])

  const completeSession = useCallback(() => {
    if (settings.soundEnabled) {
      playCompletionChime()
    }

    if (mode === 'focus') {
      const todayKey = getLocalDateKey()
      const yesterdayKey = getYesterdayDateKey()
      const completedFocusSeconds = settings.focusMinutes * 60

      setDailyStats((prev) => {
        const base =
          prev.date === todayKey
            ? prev
            : { date: todayKey, completedSessions: 0, totalFocusSeconds: 0 }
        return {
          date: todayKey,
          completedSessions: base.completedSessions + 1,
          totalFocusSeconds: base.totalFocusSeconds + completedFocusSeconds,
        }
      })

      setStreakData((prev) => computeNextStreak(prev, todayKey, yesterdayKey))
    }

    const nextMode: SessionMode = mode === 'focus' ? 'break' : 'focus'
    const nextDuration =
      (nextMode === 'focus' ? settings.focusMinutes : settings.breakMinutes) *
      60

    setMode(nextMode)
    updateSecondsLeft(nextDuration)
    setIsRunning(settings.autoStartNext)
  }, [
    mode,
    settings.focusMinutes,
    settings.breakMinutes,
    settings.soundEnabled,
    settings.autoStartNext,
    updateSecondsLeft,
  ])

  const completeSessionRef = useRef(completeSession)
  useEffect(() => {
    completeSessionRef.current = completeSession
  }, [completeSession])

  // Single interval effect with strict cleanup to prevent runaway timers
  useEffect(() => {
    if (!isRunning) return

    const intervalId = window.setInterval(() => {
      if (secondsLeftRef.current <= 1) {
        completeSessionRef.current()
      } else {
        updateSecondsLeft(secondsLeftRef.current - 1)
      }
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [isRunning, updateSecondsLeft])

  const start = useCallback(() => {
    setIsRunning(true)
  }, [])

  const pause = useCallback(() => {
    setIsRunning(false)
  }, [])

  const toggleRunning = useCallback(() => {
    setIsRunning((prev) => !prev)
  }, [])

  const reset = useCallback(() => {
    setIsRunning(false)
    updateSecondsLeft(
      (mode === 'focus' ? settings.focusMinutes : settings.breakMinutes) * 60
    )
  }, [mode, settings.focusMinutes, settings.breakMinutes, updateSecondsLeft])

  const switchMode = useCallback(
    (nextMode: SessionMode) => {
      setIsRunning(false)
      setMode(nextMode)
      updateSecondsLeft(
        (nextMode === 'focus'
          ? settings.focusMinutes
          : settings.breakMinutes) * 60
      )
    },
    [settings.focusMinutes, settings.breakMinutes, updateSecondsLeft]
  )

  const updateDuration = useCallback(
    (targetMode: SessionMode, minutes: number) => {
      const clamped = clampDuration(targetMode, minutes)
      setSettings((prev) => ({
        ...prev,
        ...(targetMode === 'focus'
          ? { focusMinutes: clamped }
          : { breakMinutes: clamped }),
      }))
      if (mode === targetMode && !isRunning) {
        updateSecondsLeft(clamped * 60)
      }
    },
    [mode, isRunning, updateSecondsLeft]
  )

  const toggleSound = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, soundEnabled: enabled }))
  }, [])

  const toggleAutoStart = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, autoStartNext: enabled }))
  }, [])

  const setAmbientSound = useCallback((ambientSound: AmbientSoundId) => {
    if (!VALID_AMBIENT_SOUNDS.has(ambientSound)) return
    setSettings((prev) => ({ ...prev, ambientSound }))
  }, [])

  const setAmbientVolume = useCallback((ambientVolume: number) => {
    const clamped = clampVolume(ambientVolume)
    setSettings((prev) => ({ ...prev, ambientVolume: clamped }))
  }, [])

  const ambientEngineRef = useRef<AmbientSoundEngine | null>(null)
  const shouldPlayAmbient =
    isRunning && mode === 'focus' && settings.ambientSound !== 'none'

  useEffect(() => {
    if (!ambientEngineRef.current) {
      ambientEngineRef.current = new AmbientSoundEngine()
    }
    if (shouldPlayAmbient) {
      ambientEngineRef.current.start(
        settings.ambientSound,
        settings.ambientVolume
      )
    } else {
      ambientEngineRef.current.stop()
    }
  }, [shouldPlayAmbient, settings.ambientSound, settings.ambientVolume])

  useEffect(() => {
    return () => {
      ambientEngineRef.current?.stop()
    }
  }, [])

  const todayKey = getLocalDateKey()
  const yesterdayKey = getYesterdayDateKey()
  const activeTodayStats: DailyStats =
    dailyStats.date === todayKey
      ? dailyStats
      : { date: todayKey, completedSessions: 0, totalFocusSeconds: 0 }

  const streakCount = getEffectiveStreakCount(
    streakData,
    todayKey,
    yesterdayKey
  )

  const progress =
    totalSecondsForMode > 0
      ? (totalSecondsForMode - secondsLeft) / totalSecondsForMode
      : 0

  return {
    mode,
    secondsLeft,
    totalSecondsForMode,
    progress,
    isRunning,
    settings,
    dailyStats: activeTodayStats,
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
  }
}
