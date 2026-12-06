import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { computeNextStreak, formatFocusDuration, formatTime } from '@/utils/time'

describe('time & streak utilities', () => {
  it('formats mm:ss cleanly', () => {
    expect(formatTime(1500)).toBe('25:00')
    expect(formatTime(65)).toBe('01:05')
    expect(formatTime(0)).toBe('00:00')
  })

  it('formats focus duration in minutes and hours', () => {
    expect(formatFocusDuration(0)).toBe('0m')
    expect(formatFocusDuration(1500)).toBe('25m')
    expect(formatFocusDuration(3600)).toBe('1h')
    expect(formatFocusDuration(5400)).toBe('1h 30m')
  })

  it('computes daily streaks accurately', () => {
    expect(
      computeNextStreak({ count: 0, lastActiveDate: null }, '2026-12-05', '2026-12-04')
    ).toEqual({ count: 1, lastActiveDate: '2026-12-05' })

    expect(
      computeNextStreak({ count: 2, lastActiveDate: '2026-12-04' }, '2026-12-05', '2026-12-04')
    ).toEqual({ count: 3, lastActiveDate: '2026-12-05' })

    expect(
      computeNextStreak({ count: 3, lastActiveDate: '2026-12-05' }, '2026-12-05', '2026-12-04')
    ).toEqual({ count: 3, lastActiveDate: '2026-12-05' })

    expect(
      computeNextStreak({ count: 5, lastActiveDate: '2026-12-01' }, '2026-12-05', '2026-12-04')
    ).toEqual({ count: 1, lastActiveDate: '2026-12-05' })
  })
})

describe('Focus Pomodoro App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('allows changing focus and break lengths', () => {
    render(<App />)

    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('25:00')

    const focusInput = screen.getByLabelText('Focus length') as HTMLInputElement
    fireEvent.change(focusInput, { target: { value: '15' } })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('15:00')

    const breakTab = screen.getByRole('tab', { name: 'Break' })
    fireEvent.click(breakTab)
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('05:00')

    const breakInput = screen.getByLabelText('Break length') as HTMLInputElement
    fireEvent.change(breakInput, { target: { value: '10' } })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('10:00')
  })

  it('starts, pauses, resets, and cleans up intervals without leaks', () => {
    const clearIntervalSpy = vi.spyOn(window, 'clearInterval')
    const { unmount } = render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /start/i }))

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('24:57')

    fireEvent.click(screen.getByRole('button', { name: /pause/i }))
    expect(clearIntervalSpy).toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('24:57')

    fireEvent.click(screen.getByRole('button', { name: /reset timer/i }))
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('25:00')

    unmount()
  })

  it('switches from focus to break and tracks today sessions, focus time, and streak', () => {
    render(<App />)

    const focusInput = screen.getByLabelText('Focus length') as HTMLInputElement
    fireEvent.change(focusInput, { target: { value: '1' } })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('01:00')

    fireEvent.click(screen.getByRole('button', { name: /start/i }))

    act(() => {
      vi.advanceTimersByTime(60_000)
    })

    // Switched to Break mode with default 5:00
    expect(screen.getByRole('tab', { name: 'Break' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('05:00')

    // Tracked 1 completed session, 1m focus time, and 1d streak
    expect(screen.getByTestId('today-sessions-count')).toHaveTextContent('1')
    expect(screen.getByTestId('today-focus-time')).toHaveTextContent('1m')
    expect(screen.getByTestId('daily-streak-count')).toHaveTextContent('1d')
  })

  it('provides all 6 calm focus ambience options and plays only during active focus', () => {
    render(<App />)

    const expectedLabels = [
      'Forest',
      'Summer Night',
      'Beach',
      'Summer Rain',
      'Stove Fire',
      'None',
    ]

    for (const label of expectedLabels) {
      expect(screen.getByRole('radio', { name: label })).toBeInTheDocument()
    }

    // Default is None -> Off
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked()
    expect(screen.getByText('Off')).toBeInTheDocument()

    // Selecting Forest while idle shows "Plays during focus" and volume slider
    fireEvent.click(screen.getByRole('radio', { name: 'Forest' }))
    expect(screen.getByRole('radio', { name: 'Forest' })).toBeChecked()
    expect(screen.getByText('Plays during focus')).toBeInTheDocument()
    expect(screen.getByLabelText('Ambient sound volume')).toBeInTheDocument()

    // Starting focus switches status to "Playing"
    fireEvent.click(screen.getByRole('button', { name: /start/i }))
    expect(screen.getByText('Playing')).toBeInTheDocument()

    // Switching to Break stops ambient playback
    fireEvent.click(screen.getByRole('tab', { name: 'Break' }))
    expect(screen.getByText('Plays during focus')).toBeInTheDocument()
  })

  it('clamps focus length to max 60 min and break length to max 30 min', () => {
    render(<App />)

    const focusInput = screen.getByLabelText('Focus length') as HTMLInputElement
    fireEvent.change(focusInput, { target: { value: '90' } })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('60:00')
    expect(screen.getByLabelText('Increase Focus length')).toBeDisabled()

    fireEvent.click(screen.getByRole('tab', { name: 'Break' }))
    const breakInput = screen.getByLabelText('Break length') as HTMLInputElement
    fireEvent.change(breakInput, { target: { value: '45' } })
    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('30:00')
    expect(screen.getByLabelText('Increase Break length')).toBeDisabled()
  })

  it('sanitizes tampered or malformed localStorage payloads safely', () => {
    const todayKey = new Date()
    const yyyy = todayKey.getFullYear()
    const mm = String(todayKey.getMonth() + 1).padStart(2, '0')
    const dd = String(todayKey.getDate()).padStart(2, '0')

    window.localStorage.setItem(
      'focus_timer_settings_v1',
      JSON.stringify({
        focusMinutes: 9999,
        breakMinutes: -50,
        soundEnabled: 'not-a-boolean',
        ambientSound: 'javascript:alert(1)',
        ambientVolume: Number.NaN,
      })
    )
    window.localStorage.setItem(
      'focus_timer_daily_stats_v1',
      JSON.stringify({
        date: `${yyyy}-${mm}-${dd}`,
        completedSessions: -10,
        totalFocusSeconds: 'invalid',
      })
    )
    window.localStorage.setItem(
      'focus_timer_streak_v1',
      JSON.stringify({
        count: -3,
        lastActiveDate: '<script>alert(1)</script>',
      })
    )

    render(<App />)

    expect(screen.getByTestId('timer-countdown')).toHaveTextContent('60:00')
    expect(screen.getByRole('radio', { name: 'None' })).toBeChecked()
    expect(screen.getByTestId('today-sessions-count')).toHaveTextContent('0')
    expect(screen.getByTestId('today-focus-time')).toHaveTextContent('0m')
    expect(screen.getByTestId('daily-streak-count')).toHaveTextContent('0d')
  })
})
