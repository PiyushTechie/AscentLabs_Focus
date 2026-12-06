export type SessionMode = 'focus' | 'break'

export type AmbientSoundId =
  | 'forest'
  | 'summer-night'
  | 'beach'
  | 'summer-rain'
  | 'stove-fire'
  | 'none'

export interface TimerSettings {
  focusMinutes: number
  breakMinutes: number
  soundEnabled: boolean
  autoStartNext: boolean
  ambientSound: AmbientSoundId
  ambientVolume: number
}

export interface DailyStats {
  date: string
  completedSessions: number
  totalFocusSeconds: number
}

export interface StreakData {
  count: number
  lastActiveDate: string | null
}
