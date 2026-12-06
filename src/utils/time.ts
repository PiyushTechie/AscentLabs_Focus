import type { StreakData } from '@/types/pomodoro'

export function formatTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatFocusDuration(totalSeconds: number): string {
  const totalMinutes = Math.floor(Math.max(0, totalSeconds) / 60)
  if (totalMinutes < 60) {
    return `${totalMinutes}m`
  }
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getYesterdayDateKey(date: Date = new Date()): string {
  const yesterday = new Date(date)
  yesterday.setDate(yesterday.getDate() - 1)
  return getLocalDateKey(yesterday)
}

export function computeNextStreak(
  current: StreakData,
  todayKey: string,
  yesterdayKey: string
): StreakData {
  if (current.lastActiveDate === todayKey) {
    return {
      count: Math.max(1, current.count),
      lastActiveDate: todayKey,
    }
  }
  if (current.lastActiveDate === yesterdayKey) {
    return {
      count: current.count + 1,
      lastActiveDate: todayKey,
    }
  }
  return {
    count: 1,
    lastActiveDate: todayKey,
  }
}

export function getEffectiveStreakCount(
  current: StreakData,
  todayKey: string,
  yesterdayKey: string
): number {
  if (
    current.lastActiveDate === todayKey ||
    current.lastActiveDate === yesterdayKey
  ) {
    return current.count
  }
  return 0
}
