export function playCompletionChime(): void {
  if (typeof window === 'undefined') return

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext

  if (!AudioCtx) return

  try {
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + startOffset)

      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.03)
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + startOffset + duration
      )

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration)
    }

    // Gentle two-note ascending chime (C5 -> G5)
    playTone(523.25, 0, 0.45)
    playTone(783.99, 0.18, 0.65)

    window.setTimeout(() => {
      void ctx.close()
    }, 1200)
  } catch {
    // Ignore audio playback errors if blocked by browser autoplay policy
  }
}
